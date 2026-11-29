// Original conceptual apparatus, not a recovered wheel or dice mechanism. Fixed group statistics only:
// wheel medians 25%/45%; hypothetical probation-sentence means 5.28/7.81 months. No invented raw responses.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/anchoring_wheel.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "anchoring_wheel", "portrait");
export const ANCHOR_FPS = 30;
const TAIL_S = 1.2;
export const ANCHOR_FRAMES = Math.ceil((S.duration + TAIL_S) * ANCHOR_FPS);
const Q = {
  wheel: S.at("hook", "Անիվը"), un: S.at("hook", "ՄԱԿ-ի"), answer: S.at("hook", "պատասխանները"),
  question: S.at("question", "քանի՞"), african: S.at("question", "աֆրիկյան"),
  spin: S.at("question", "պտտեցնում"), irrelevant: S.at("question", "ոչինչ"),
  zero: S.at("wheel", "0-ից"), hundred: S.at("wheel", "100"), rigged: S.at("wheel", "սարքած"),
  ten: S.at("wheel", "10-ի"), sixtyFive: S.at("wheel", "65-ի"),
  higher: S.at("wheel", "բա՞րձր"), lower: S.at("wheel", "ցածր"), estimate: S.at("wheel", "գնահատականը"),
  different: S.at("wheel", "տարբեր"),
  lowGroup: S.at("showcase", "10"), lowMedian: S.at("showcase", "25"),
  highGroup: S.at("showcase", "65"), highMedian: S.at("showcase", "45"),
  sorted: S.at("showcase", "փոքրից"), centre: S.at("showcase", "կենտրոնը"), compare: S.at("showcase", "Համեմատի՛ր"),
  anchor: S.at("anchor", "խարսխման"), first: S.at("anchor", "Առաջին"),
  can: S.at("anchor", "կարող"), noInfo: S.at("anchor", "տեղեկություն"), stakes: S.at("anchor", "կախված"),
  people: S.at("dice", "52"), junior: S.at("dice", "սկսնակ"), dice: S.at("dice", "զառեր"),
  lowDice: S.at("dice", "3"), highDice: S.at("dice", "9"),
  demand: S.at("dice", "դատախազի"), probation: S.at("dice", "պայմանական"), decision: S.at("dice", "որոշումն"),
  lowMean: S.at("dice_results", "5,28"), highMean: S.at("dice_results", "7,81"),
  sameCase: S.at("dice_results", "նույնն"), diceCompare: S.at("dice_results", "Համեմատի՛ր"),
  viewer: S.at("doubt", "Քեզ"), predict: S.at("doubt", "կանխատեսում"),
  known: S.at("doubt", "Գիտենք"), groups: S.at("doubt", "խմբերը"), unrelated: S.at("doubt", "կապ"),
  dram: S.at("takeaway", "Դրամով"), ask: S.at("takeaway", "առաջին"), origin: S.at("takeaway", "որտեղի՞ց"),
};
const on = (t: number, cue: number) => ramp(t, cue, 0.35);
const SOURCES = {
  hook: "Tversky & Kahneman, 1974 · փորձի վերակազմություն",
  question: "Tversky & Kahneman, 1974 · վերակազմություն",
  wheel: "Tversky & Kahneman, 1974 · Shleifer, 2012 · վերակազմություն",
  medians: "Tversky & Kahneman, 1974 · խմբերի մեդիաններ",
  anchor: "Tversky & Kahneman, 1974",
  dice: "Englich, Mussweiler & Strack, 2006 · փորձ 3 · պայմանական գործ · վերակազմություն",
  means: "Englich et al., 2006 · փորձ 3 · պայմանական գործ · խմբերի միջիններ",
  doubt: "Tversky & Kahneman, 1974 · Englich et al., 2006",
};
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 110, top: 110, width: 820, color: C.dim, fontFamily: FONT, fontSize: 30, lineHeight: 1.25, textAlign: "center" }}>{text}</div>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;
const CONDITIONS = [10, 65];
const MEDIANS = [25, 45];
const DICE_TOTALS = [3, 9];
const MEANS = [5.28, 7.81];
const MONTH_MAX = 10;
const dec = (n: number) => n.toFixed(2).replace(".", ",");

// The numbered arc leaves room between 0 and 100. It represents the reported range, not apparatus geometry.
const wheelAngle = (value: number) => -150 + 300 * value / 100;
const stoppedRotation = (value: number) => 1080 - wheelAngle(value);
const Wheel: React.FC<{ x: number; y: number; r: number; rotation: number; range?: number; ten?: number; sixtyFive?: number; chosen?: number }> = ({ x, y, r, rotation, range = 0, ten = 0, sixtyFive = 0, chosen }) => {
  const point = (value: number, radial: number) => {
    const angle = (wheelAngle(value) + rotation) * Math.PI / 180;
    return [x + radial * Math.sin(angle), y - radial * Math.cos(angle)];
  };
  return <g>
    <circle cx={x} cy={y} r={r} fill={C.panel} stroke={C.grey} strokeWidth={5} />
    {Array.from({ length: 21 }, (_, i) => {
      const a = point(i * 5, r - 8), b = point(i * 5, r - 22);
      return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i % 2 ? C.grey : C.ink} strokeWidth={2} />;
    })}
    {[[0, range], [100, range], [10, ten], [65, sixtyFive]].map(([value, opacity]) => {
      const p = point(value, r - 43);
      return <text key={value} x={p[0]} y={p[1] + 11} textAnchor="middle" fill={value === chosen ? C.orange : C.ink} fontFamily={FONT} fontSize={30} fontWeight={800} opacity={opacity}>{value}</text>;
    })}
    <circle cx={x} cy={y} r={25} fill={C.bg} stroke={C.orange} strokeWidth={4} />
    <path d={`M ${x - 15} ${y - r - 18} L ${x + 15} ${y - r - 18} L ${x} ${y - r + 8} Z`} fill={C.orange} />
  </g>;
};
const Folder: React.FC<{ x: number; y: number; w?: number; opacity?: number }> = ({ x, y, w = 420, opacity = 1 }) => <g opacity={opacity}>
  <path d={`M ${x} ${y + 32} V ${y} H ${x + w * 0.43} L ${x + w * 0.5} ${y + 32} H ${x + w} V ${y + 215} H ${x} Z`} fill={C.panel} stroke={C.orange} strokeWidth={4} />
  {[0, 1, 2].map((i) => <line key={i} x1={x + 40} x2={x + w - 40} y1={y + 85 + i * 34} y2={y + 85 + i * 34} stroke={C.dim} strokeWidth={5} />)}
</g>;
const Anchor: React.FC<{ x: number; y: number; opacity: number }> = ({ x, y, opacity }) => <g transform={`translate(${x} ${y})`} opacity={opacity}>
  <circle cy={-60} r={18} fill="none" stroke={C.orange} strokeWidth={7} />
  <path d="M 0 -42 V 65 M -38 -16 H 38 M -70 20 Q -65 70 0 76 Q 65 70 70 20 M -80 28 L -70 20 L -57 31 M 80 28 L 70 20 L 57 31" fill="none" stroke={C.orange} strokeWidth={8} strokeLinecap="round" />
</g>;

const Intro: React.FC<{ t: number }> = ({ t }) => {
  const questioning = t >= S.beat("question").start;
  const rotation = Math.max(0, t - Q.wheel) * 70 + Math.max(0, t - Q.spin) * 140;
  return <Backdrop><Source text={questioning ? SOURCES.question : SOURCES.hook} />
    <Title text={questioning ? "ՄԱԿ-ի անդամների քանի՞ տոկոսն են աֆրիկյան երկրները" : "Անիվն ի՞նչ կապ ունի ՄԱԿ-ի հետ"} on={questioning ? 1 : on(t, Q.un)} y={260} size={40} />
    <Svg>
      <Wheel x={330} y={650} r={205} rotation={rotation} />
      {/* Empty group panels establish two conditions without inventing a participant count or answer. */}
      {[480, 720].map((y, i) => <g key={i} opacity={on(t, Q.answer)}>
        <rect x={640} y={y} width={265} height={160} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={3} />
        <path d={`M 700 ${y + 110} H 845`} stroke={C.dim} strokeWidth={3} />
      </g>)}
      {/* Generic country cards, without flags, geographic membership or a current denominator. */}
      <g opacity={on(t, Q.african)}>{[0, 1, 2].map((i) => <rect key={i} x={200 + i * 250} y={945} width={180} height={64} rx={10} fill={C.panel} stroke={C.dim} strokeWidth={2} />)}</g>
      <path d="M 520 650 H 610" stroke={C.orange} strokeWidth={4} strokeDasharray="10 10" opacity={on(t, Q.question) * (1 - on(t, Q.irrelevant))} />
      <path d="M 550 615 L 600 685 M 600 615 L 550 685" stroke={C.red} strokeWidth={5} opacity={on(t, Q.irrelevant)} />
    </Svg>
  </Backdrop>;
};

const WheelProcedure: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.wheel} />
  <Title text="ՄԱԿ-ի անդամների քանի՞ տոկոսն են աֆրիկյան երկրները" on={1} y={250} size={36} />
  <Svg>{CONDITIONS.map((value, i) => {
    const cue = i === 0 ? Q.ten : Q.sixtyFive, x = 300 + i * 480;
    const stop = ramp(t, cue, 0.9, easeInOut);
    const spinAtCue = Math.max(0, cue - S.beat("wheel").start) * 180;
    const target = Math.ceil(spinAtCue / 360) * 360 + stoppedRotation(value);
    const rotation = t < cue ? Math.max(0, t - S.beat("wheel").start) * 180 : lerp(spinAtCue, target, stop);
    return <g key={value}>
      <Wheel x={x} y={560} r={174} rotation={rotation} range={on(t, Q.zero) * on(t, Q.hundred)} ten={on(t, Q.ten)} sixtyFive={on(t, Q.sixtyFive)} chosen={value} />
      <rect x={x - 90} y={774} width={180} height={100} rx={18} fill={C.panel} stroke={t >= Q.different ? C.orange : C.grey} strokeWidth={3} opacity={on(t, Q.estimate)} />
      <path d={`M ${x - 45} 842 H ${x + 45}`} stroke={C.ink} strokeWidth={3} strokeDasharray="8 6" strokeDashoffset={-Math.max(0, t - Q.estimate) * 12} opacity={on(t, Q.estimate)} />
      <circle cx={x} cy={360} r={9 + 2 * Math.sin(t * 3 + i)} fill={C.orange} opacity={on(t, Q.rigged)} />
    </g>;
  })}</Svg>
  {CONDITIONS.map((value, i) => <React.Fragment key={value}>
    <Tag text={String(value)} x={300 + i * 480} y={730} size={44} color={C.orange} width={200} opacity={on(t, i === 0 ? Q.ten : Q.sixtyFive)} />
    <Tag text="բա՞րձր է" x={230 + i * 480} y={935} size={30} width={170} opacity={on(t, Q.higher)} />
    <Tag text="ցածր" x={390 + i * 480} y={935} size={30} width={130} opacity={on(t, Q.lower)} />
  </React.Fragment>)}
  <Tag text="գնահատականը" x={540} y={1005} size={34} opacity={on(t, Q.estimate)} />
</Backdrop>;

const WheelResults: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.medians} />
  <Title text="ՄԱԿ-ի անդամների քանի՞ տոկոսն են աֆրիկյան երկրները" on={1} y={250} size={36} />
  <Svg>{MEDIANS.map((median, i) => {
    const y = 565 + i * 275, x = 330 + 570 * median / 100;
    const cue = i === 0 ? Q.lowMedian : Q.highMedian;
    return <g key={median}>
      <rect x={135} y={y - 65} width={135} height={130} rx={18} fill={C.panel} stroke={C.orange} strokeWidth={3} />
      <text x={202} y={y + 18} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={56} fontWeight={850}>{CONDITIONS[i]}</text>
      <line x1={330} x2={900} y1={y} y2={y} stroke={C.grey} strokeWidth={5} />
      {[0, 100].map((tick) => <g key={tick}><line x1={330 + tick * 5.7} x2={330 + tick * 5.7} y1={y - 12} y2={y + 12} stroke={C.dim} strokeWidth={3} /><text x={330 + tick * 5.7} y={y + 48} textAnchor="middle" fill={C.dim} fontFamily={FONT} fontSize={30}>{tick}</text></g>)}
      {/* Reveal at the measured position; no intermediate estimate or personal trajectory. */}
      <g opacity={on(t, cue)}>
        <line x1={x} x2={x} y1={y - 25} y2={y + 25} stroke={C.orange} strokeWidth={6} />
        <circle cx={x} cy={y} r={12} fill={C.orange} />
        <text x={x} y={y - 44} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={46} fontWeight={850}>{median}%</text>
      </g>
      <circle cx={202} cy={y - 92} r={9} fill={C.orange} opacity={on(t, i === 0 ? Q.lowGroup : Q.highGroup)} />
      <path d={`M 330 ${y + 72} H 900 M 880 ${y + 62} l 20 10 l -20 10`} stroke={C.dim} strokeWidth={3} fill="none" opacity={on(t, Q.sorted)} />
      <rect x={120} y={y - 120} width={820} height={235} rx={20} fill="none" stroke={C.orange} strokeWidth={3} opacity={on(t, Q.compare) * (0.55 + 0.3 * Math.sin((t - Q.compare) * 2 + i))} />
    </g>;
  })}</Svg>
  {[0, 1].map((i) => <React.Fragment key={i}>
    <Tag text="Անիվ" x={202} y={450 + i * 275} size={30} width={150} />
    <Tag text="խմբի պատասխանների մեդիանը" x={620} y={420 + i * 275} size={30} width={620} opacity={on(t, i === 0 ? Q.lowMedian : Q.highMedian)} />
  </React.Fragment>)}
  <Tag text="կենտրոնը ցույց տվող թիվն է" x={540} y={1005} size={32} opacity={on(t, Q.centre)} />
</Backdrop>;

const Metaphor: React.FC<{ t: number }> = ({ t }) => {
  const folder = on(t, Q.stakes);
  return <Backdrop><Source text={SOURCES.anchor} />
    <Title text="Խարսխման ազդեցություն" on={on(t, Q.anchor)} y={260} size={48} />
    <Svg>
      <rect x={190} y={455} width={220} height={180} rx={22} fill={C.panel} stroke={C.orange} strokeWidth={4} />
      <text x={300} y={565} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={64} fontWeight={800} opacity={on(t, Q.first)}>10</text>
      <path d="M 300 635 V 685 Q 300 720 390 720 H 570" stroke={C.orange} strokeWidth={4} fill="none" strokeDasharray="9 9" opacity={on(t, Q.can)} />
      <Anchor x={630} y={685} opacity={on(t, Q.anchor)} />
      <path d="M 445 460 l 40 40 m 0 -40 l -40 40" stroke={C.red} strokeWidth={5} opacity={on(t, Q.noInfo)} />
      <circle cx={lerp(300, 540, (Math.max(0, t - Q.can) % 1.8) / 1.8)} cy={720} r={7} fill={C.orange} opacity={on(t, Q.can) * (1 - folder)} />
      <Folder x={500} y={820 - 70 * folder} w={390} opacity={folder} />
    </Svg>
    <Tag text="առաջին թիվը" x={300} y={390} size={34} width={350} opacity={on(t, Q.first)} />
  </Backdrop>;
};

const PIPS: Record<number, number[][]> = {
  1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
  5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
};
const Die: React.FC<{ x: number; y: number; value: number; rotation?: number; reveal: number }> = ({ x, y, value, rotation = 0, reveal }) => <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
  <rect x={-47} y={-47} width={94} height={94} rx={14} fill={C.ink} stroke={C.grey} strokeWidth={3} />
  {PIPS[value].map(([px, py], i) => <circle key={i} cx={-47 + 94 * px} cy={-47 + 94 * py} r={7} fill={C.bg} opacity={reveal} />)}
</g>;

const DiceProcedure: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.dice} />
  <Title text={t >= Q.junior ? "52 սկսնակ իրավաբան" : "52"} on={on(t, Q.people)} y={260} size={42} />
  <Svg><Folder x={300} y={370} w={480} />
    {DICE_TOTALS.map((total, i) => {
      const x = 300 + i * 480, cue = i === 0 ? Q.lowDice : Q.highDice;
      const roll = (1 - on(t, cue)) * Math.sin(Math.max(0, t - Q.dice) * 12) * 18;
      // One illustrative pair for each reported total, not a reconstruction of a particular participant's throw.
      return <g key={total} opacity={on(t, Q.dice)}>
        <Die x={x - 59} y={685} value={i === 0 ? 1 : 4} rotation={roll} reveal={on(t, cue)} />
        <Die x={x + 59} y={685} value={i === 0 ? 2 : 5} rotation={-roll} reveal={on(t, cue)} />
        <rect x={x - 170} y={778} width={340} height={170} rx={18} fill={C.panel} stroke={C.orange} strokeWidth={3} opacity={on(t, Q.demand)} />
        <text x={x} y={907} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={46} fontWeight={800} opacity={on(t, cue) * on(t, Q.demand)}>{total}</text>
        <path d={`M ${x} 960 V 1005 H ${x + 100}`} fill="none" stroke={C.ink} strokeWidth={3} opacity={on(t, Q.decision)} />
      </g>;
    })}
    <path d="M 350 540 H 730" stroke={C.orange} strokeWidth={4} strokeDasharray="12 12" strokeDashoffset={-Math.max(0, t - Q.probation) * 22} opacity={on(t, Q.probation)} />
  </Svg>
  <Tag text="պայմանական գործ" x={540} y={335} size={34} />
  <Tag text="պայմանական պատժի ամիսներով" x={540} y={580} size={32} opacity={on(t, Q.probation)} />
  {[0, 1].map((i) => <Tag key={i} text="դատախազի պահանջ" x={300 + i * 480} y={820} size={30} width={330} opacity={on(t, Q.demand)} />)}
</Backdrop>;

const DiceResults: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.means} />
  <Title text="պայմանական պատժի ամիսներով" on={1} y={260} size={40} />
  <Svg>{MEANS.map((mean, i) => {
    const y = 550 + i * 290, cue = i === 0 ? Q.lowMean : Q.highMean;
    return <g key={mean}>
      <rect x={130} y={y - 55} width={135} height={110} rx={18} fill={C.panel} stroke={C.orange} strokeWidth={3} />
      <text x={197} y={y + 16} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={52} fontWeight={850}>{DICE_TOTALS[i]}</text>
      <path d={`M 330 ${y - 50} V ${y + 52} H 900`} stroke={C.grey} strokeWidth={3} fill="none" />
      <rect x={330} y={y - 33} width={570 * mean / MONTH_MAX} height={62} fill={C.orange} opacity={on(t, cue)} />
      <text x={330 + 570 * mean / MONTH_MAX} y={y - 60} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={46} fontWeight={850} opacity={on(t, cue)}>{dec(mean)}</text>
      {[0, MONTH_MAX].map((tick) => <text key={tick} x={330 + 570 * tick / MONTH_MAX} y={y + 96} textAnchor="middle" fill={C.dim} fontFamily={FONT} fontSize={30}>{tick}</text>)}
      <circle cx={lerp(270, 320, (Math.max(0, t - Q.lowMean) % 1.5) / 1.5)} cy={y} r={6 + 2 * on(t, Q.diceCompare)} fill={C.ink} opacity={on(t, Q.lowMean)} />
    </g>;
  })}</Svg>
  {[0, 1].map((i) => <React.Fragment key={i}>
    <Tag text="զառերի գումարը" x={200} y={435 + i * 290} size={30} width={230} />
    <Tag text="միջինը" x={600} y={395 + i * 290} size={32} opacity={on(t, i === 0 ? Q.lowMean : Q.highMean)} />
  </React.Fragment>)}
  <Tag text="ամիս" x={540} y={1008} size={32} color={C.dim} />
  <Tag text="Գործի նյութերը նույնն էին" x={540} y={345} size={32} opacity={on(t, Q.sameCase)} />
</Backdrop>;

const Doubt: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.doubt} />
  <Svg>
    <rect x={760} y={450} width={180} height={360} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={3} />
    <path d="M 800 690 H 900" stroke={C.dim} strokeWidth={3} />
    <circle cx={lerp(800, 900, (Math.max(0, t - Q.viewer) % 1.8) / 1.8)} cy={690} r={6} fill={C.dim} opacity={on(t, Q.viewer) * (1 - on(t, Q.known))} />
    <path d="M 705 560 L 750 600 M 750 560 L 705 600" stroke={C.red} strokeWidth={5} opacity={on(t, Q.predict)} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={140} y={385 + i * 140} width={550} height={115} rx={16} fill={C.panel} stroke={i < 2 ? C.blue : C.orange} strokeWidth={3} opacity={0.65 + 0.35 * on(t, Q.known)} />)}
    <path d="M 170 990 H 680" stroke={C.orange} strokeWidth={4} opacity={on(t, Q.unrelated)} />
    <circle cx={lerp(170, 670, (Math.max(0, t - Q.groups) % 1.8) / 1.8)} cy={990} r={7} fill={C.orange} opacity={on(t, Q.groups)} />
  </Svg>
  <Tag text="քո պատասխանը" x={850} y={340} size={30} width={230} opacity={on(t, Q.viewer)} />
  <Tag text="մեդիան" x={420} y={320} size={32} color={C.blue} width={450} />
  <Tag text="10 → 25%" x={420} y={442} size={44} width={500} />
  <Tag text="65 → 45%" x={420} y={582} size={44} width={500} />
  <Tag text="3 → միջինը՝ 5,28 ամիս" x={420} y={722} size={34} width={520} />
  <Tag text="9 → միջինը՝ 7,81 ամիս" x={420} y={862} size={34} width={520} />
  <Tag text="պայմանական գործ" x={420} y={945} size={30} color={C.dim} width={500} />
</Backdrop>;

const Closing: React.FC<{ t: number }> = ({ t }) => {
  const motionT = Math.min(t, Q.origin + 0.5);
  const rotation = lerp(0, 65, ramp(motionT, S.beat("takeaway").start, Math.max(0.5, Q.origin - S.beat("takeaway").start), easeInOut));
  return <Backdrop><Source text="նկարազարդում" />
    <Svg>
      <Wheel x={330} y={540} r={150} rotation={rotation} />
      <path d="M 510 540 H 610 M 590 520 L 610 540 L 590 560" stroke={C.orange} strokeWidth={5} fill="none" />
      <rect x={650} y={435} width={240} height={210} rx={22} fill={C.panel} stroke={C.orange} strokeWidth={3} />
      <path d="M 695 565 H 845" stroke={C.dim} strokeWidth={3} />
      <g opacity={on(t, Q.dram)}><path d="M 650 700 H 820 L 875 760 L 820 820 H 650 Z" fill={C.panel} stroke={C.ink} strokeWidth={3} /><circle cx={838} cy={760} r={9} fill={C.bg} /><text x={740} y={782} textAnchor="middle" fill={C.ink} fontFamily={FONT} fontSize={64} fontWeight={800}>֏</text></g>
      <path d="M 650 630 Q 600 700 650 745" stroke={C.dim} strokeWidth={3} fill="none" opacity={on(t, Q.dram)} />
    </Svg>
    <Tag text="առաջին թիվը" x={770} y={365} size={34} width={350} />
    <Title text="Առաջին թիվը որտեղի՞ց եկավ" on={on(t, Q.ask)} y={930} size={44} />
  </Backdrop>;
};

export const AnchoringWheel: React.FC = () => {
  const t = useT();
  const scene = t < S.beat("wheel").start ? <Intro t={t} /> : t < S.beat("showcase").start ? <WheelProcedure t={t} /> : t < S.beat("anchor").start ? <WheelResults t={t} /> : t < S.beat("dice").start ? <Metaphor t={t} /> : t < S.beat("dice_results").start ? <DiceProcedure t={t} /> : t < S.beat("doubt").start ? <DiceResults t={t} /> : t < S.beat("takeaway").start ? <Doubt t={t} /> : <Closing t={t} />;
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    {scene}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`anchoring_wheel/${S.audio}`)} />
  </AbsoluteFill>;
};
