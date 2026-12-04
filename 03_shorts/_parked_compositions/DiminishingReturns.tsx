// Parked 9:16 draft. Qualitative water illustration -> microphone -> coping with a missed word.
// No empirical utility/fear scale, failure counter, or promise that each mistake hurts less.
// Import paths are for its eventual home in render/src/series/. No live timeline exists yet.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import TL from "../data/diminishing_returns.json";
import { C, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, rel, useT } from "./parts";

const S = loadTimeline(TL, "diminishing_returns", "portrait");
export const DIMINISHING_RETURNS_FPS = 30;
const TAIL_S = 1.2;
export const DIMINISHING_RETURNS_FRAMES = Math.ceil((S.duration + TAIL_S) * DIMINISHING_RETURNS_FPS);
type Moments = Record<string, number>;
const inkStroke = { fill: "none", stroke: C.ink, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const pulse = (t: number) => 0.5 + 0.5 * Math.sin(t * 3);
const gesture = (t: number, at: number) => ramp(t, at, 0.45) * (1 - ramp(t, at + 1.1, 0.6));

// All labels >=30 px. Source occupies the same top band as parts.SourceLine, enlarged to 30 px.
const Source: React.FC<{ text: string; on?: number }> = ({ text, on = 1 }) => (
  <Tag text={text} x={540} y={155} width={860} size={30} weight={600} color={C.dim} opacity={on} />
);
const Example: React.FC = () => <Tag text="օրինակ" x={540} y={1095} size={30} color={C.dim} />;
const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1150} viewBox="0 0 1080 1150" style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>
);

// Original palette-only character; the red ripple means worry is still present, not a measured score.
const Speaker: React.FC<{ x: number; y: number; t: number; scale?: number; worry?: number; speaking?: number }> =
  ({ x, y, t, scale = 1, worry = 0, speaking = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={175} rx={113} ry={17} fill={C.panel} />
      <path d="M -68 82 Q -95 104 -94 157 H 94 Q 95 104 68 82 Z" fill={C.blue} />
      <path d={`M -60 101 Q -120 ${110 - speaking * 24} -137 ${70 - speaking * 30}`} {...inkStroke} />
      <path d={`M 60 101 Q 120 ${100 - speaking * 20} 143 ${70 - speaking * 35}`} {...inkStroke} />
      <rect x={-18} y={53} width={36} height={40} rx={12} fill={C.orange} />
      <ellipse cy={0} rx={67} ry={77} fill={C.ink} />
      <path d="M -66 -10 Q -80 -85 -20 -84 L 0 -107 L 18 -86 Q 78 -91 67 -8 Q 36 -55 -8 -44 Q -45 -42 -66 -10 Z" fill={C.grey} />
      <path d="M -41 -13 Q -29 -22 -16 -12 M 16 -12 Q 29 -22 41 -13" fill="none" stroke={C.bg} strokeWidth={5} strokeLinecap="round" />
      <circle cx={-26} cy={5} r={5} fill={C.bg} /><circle cx={26} cy={5} r={5} fill={C.bg} />
      <path d={`M -17 35 Q 0 ${40 + speaking * (6 + pulse(t) * 9)} 17 35`} fill="none" stroke={C.bg} strokeWidth={5} strokeLinecap="round" />
      <g opacity={worry} fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round">
        <path d={`M -94 -55 Q ${-114 - 5 * pulse(t)} -5 -95 37`} />
        <path d={`M 94 -55 Q ${114 + 5 * pulse(t)} -5 95 37`} />
      </g>
    </g>
  );

const Cup: React.FC<{ x: number; y: number; t: number; at: number; opacity?: number }> = ({ x, y, t, at, opacity = 1 }) => {
  const drank = ramp(t, at, 1.8, easeInOut);
  const top = lerp(-48, 20, drank);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-16 * gesture(t, at)})`} opacity={opacity}>
      <path d="M -78 -104 L -64 100 Q 0 115 64 100 L 78 -104" fill={C.bg2} stroke={C.ink} strokeWidth={7} />
      <path d={`M -66 ${top} Q 0 ${top + 8 * Math.sin(t * 2)} 66 ${top} L 59 92 Q 0 104 -59 92 Z`} fill={C.blue} opacity={0.75} />
      <ellipse cy={-104} rx={78} ry={16} fill={C.panel} stroke={C.ink} strokeWidth={6} />
      <path d="M -48 -76 L -40 65" fill="none" stroke={C.ink} strokeWidth={5} opacity={0.3} strokeLinecap="round" />
    </g>
  );
};

const Microphone: React.FC<{ x: number; y: number; morph?: number }> = ({ x, y, morph = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={lerp(-78, -42, morph)} y={-104} width={lerp(156, 84, morph)} height={lerp(204, 148, morph)} rx={lerp(12, 42, morph)} fill={C.panel} stroke={C.ink} strokeWidth={7} />
    <g opacity={morph}>
      {[-66, -44, -22, 0].map((y0) => <path key={y0} d={`M -27 ${y0} H 27`} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />)}
      <path d="M -66 0 V 14 Q -66 70 0 70 Q 66 70 66 14 V 0 M 0 70 V 214 M -75 214 H 75" {...inkStroke} />
    </g>
    <ellipse cy={-104} rx={78 * (1 - morph)} ry={16 * (1 - morph)} fill={C.blue} opacity={1 - morph} />
  </g>
);

// A wordless speech stroke: a literal missing segment, then a repaired route around it.
const SpeechPath: React.FC<{ x: number; y: number; t: number; missing?: number; repair?: number; on?: number }> =
  ({ x, y, t, missing = 0, repair = 0, on = 1 }) => (
    <g transform={`translate(${x} ${y})`} opacity={on}>
      <rect width={480} height={145} rx={30} fill={C.panel} stroke={C.grey} strokeWidth={3} />
      <path d="M 54 145 L 32 170 L 100 145" fill={C.panel} stroke={C.grey} strokeWidth={3} />
      <path d="M 28 70 Q 55 38 81 70 T 134 70 T 187 70" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <path d="M 187 70 Q 214 38 240 70 T 293 70" fill="none" stroke={C.ink} strokeWidth={8} opacity={1 - missing} />
      <path d="M 293 70 Q 320 38 346 70 T 399 70 L 450 70" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={0.65 + 0.35 * pulse(t)} />
      <circle cx={240} cy={70} r={31} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="8 10" opacity={missing * (1 - 0.6 * repair)} />
      <path d="M 181 70 Q 240 163 299 70" fill="none" stroke={C.orange} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - repair} />
    </g>
  );

const Audience: React.FC<{ t: number; on?: number; small?: boolean }> = ({ t, on = 1, small = false }) => (
  <g opacity={on}>
    {[-1, 0, 1].map((i) => (
      <g key={i} transform={`translate(${540 + i * (small ? 112 : 190)} ${1015 + 3 * Math.sin(t * 1.5 + i)})`}>
        <circle cy={-24} r={small ? 20 : 28} fill={C.dim} />
        <path d={small ? "M -36 38 Q -38 0 0 0 Q 38 0 36 38 Z" : "M -55 54 Q -56 10 0 10 Q 56 10 55 54 Z"} fill={C.grey} />
      </g>
    ))}
  </g>
);

// Scene 1: the only diminishing sequence is a clearly marked, qualitative water example.
const Water: React.FC<{ m: Moments }> = ({ m }) => {
  const t = useT();
  const name = ramp(t, m.name, 0.6);
  const precise = ramp(t, m.precise, 0.5);
  const focus = ramp(t, m.extra, 0.6);
  const starts = [m.first, m.next, m.each];
  return (
    <Backdrop>
      <Source text={t < m.source ? "Սաքեր և ուրիշներ, 2014" : "Գրինլոու և ուրիշներ, 2022"} />
      <Tag text="Նվազող հատույց" x={540} y={285} size={52} opacity={name * (1 - precise)} />
      <Tag text={<>նվազող սահմանային<br />օգտակարություն</>} x={540} y={265} size={44} opacity={precise} />
      <Canvas>
        {[280, 540, 800].map((x, i) => (
          <React.Fragment key={x}>
            <Cup x={x} y={580} t={t} at={starts[i]} />
            {/* Radius values are illustrative design sizes, not empirical relief values. */}
            <circle cx={x} cy={815} r={[65, 43, 24][i] + 3 * pulse(t)} fill={C.orange} opacity={0.6 * ramp(t, starts[i], 0.7) * (i === 2 ? 1 : 1 - 0.65 * focus)} />
            <path d={`M ${x} 710 V 745 M ${x - 10} 735 L ${x} 745 L ${x + 10} 735`} fill="none" stroke={C.blue} strokeWidth={5} opacity={ramp(t, starts[i], 0.7)} />
          </React.Fragment>
        ))}
        <Speaker x={540} y={985} scale={0.46} t={t} speaking={0.1 + 0.25 * ramp(t, m.relief, 1)} />
        <path d={`M 436 966 Q 424 ${951 + 5 * pulse(t)} 434 935 Q 447 953 436 966 Z`} fill={C.blue} opacity={1 - ramp(t, m.sated, 1)} />
      </Canvas>
      <Example />
    </Backdrop>
  );
};

// Scene 2: preserve the shape connection, then explicitly separate the psychological explanation.
const Speaking: React.FC<{ m: Moments }> = ({ m }) => {
  const t = useT();
  const morph = ramp(t, m.public, 1.2, easeInOut);
  const mistake = ramp(t, m.forgot, 0.45);
  const repair = ramp(t, m.continue, 1.0, easeInOut);
  const split = ramp(t, m.analogy, 0.8);
  const learn = ramp(t, m.learn, 0.8);
  return (
    <Backdrop>
      <Source text="Քրասք և ուրիշներ, 2014" on={ramp(t, m.analogy, 0.4)} />
      <Tag text="Կարո՞ղ է պակաս ցավեցնել" x={540} y={285} size={44} opacity={ramp(t, m.ask, 0.4) * (1 - learn)} />
      <Tag text="Վարժվել ու սովորել" x={540} y={285} size={48} opacity={learn} />
      <Canvas>
        <Microphone x={800} y={580} morph={morph} />
        <Speaker x={375} y={745} t={t} worry={0.85 * morph} speaking={0.5 + 0.25 * pulse(t)} />
        <SpeechPath x={220} y={455} t={t} missing={mistake} repair={repair} on={morph} />
        <Audience t={t} on={morph} />
        {/* Imagined catastrophe moves away from the recoverable actual speech, rather than disappearing as a cure. */}
        <g transform={`translate(${720 + split * 125} ${840 - split * 100})`} opacity={mistake * (1 - 0.65 * split)}>
          <circle r={62} fill={C.panel} stroke={C.red} strokeWidth={4} strokeDasharray="9 9" />
          <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={C.red} strokeWidth={7} strokeLinecap="round" />
        </g>
        <path d="M 515 800 Q 630 905 750 800" fill="none" stroke={C.orange} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, m.cope, 1)} />
        <g opacity={ramp(t, m.fear, 0.5)} stroke={C.red} strokeWidth={5} fill="none">
          <path d={`M 252 718 Q ${230 - 5 * pulse(t)} 752 252 784`} />
        </g>
      </Canvas>
      <Example />
    </Backdrop>
  );
};

// Scene 3: qualitative rehearsal and a source sheet, followed by the limitation on failure accumulation.
const Evidence: React.FC<{ m: Moments }> = ({ m }) => {
  const t = useT();
  const doubt = ramp(t, m.doubt, 0.6);
  const success = ramp(t, m.success, 0.8);
  const repair = ramp(t, m.overcome, 1.1);
  const caution = ramp(t, m.promise, 0.5);
  return (
    <Backdrop>
      <Source text={t < m.doubt ? "Էբրահիմի և ուրիշներ, 2019" : "Բանդուրա, 1977"} />
      <Tag text="Վարժությունները կարող են օգնել" x={540} y={280} size={42} opacity={ramp(t, m.exercise, 0.5) * (1 - doubt)} />
      <Tag text="Ամեն սխալ պարտադիր չի օգնում" x={540} y={280} size={42} opacity={doubt} />
      <Canvas>
        <Speaker x={345} y={730} t={t} worry={0.85} speaking={0.6 + 0.25 * pulse(t)} />
        <Microphone x={790} y={665} />
        <Audience t={t} small on={1 - doubt} />
        <g transform={`translate(710 ${390 + 4 * Math.sin(t * 1.4)})`} opacity={ramp(t, m.study, 0.5) * (1 - doubt)}>
          <rect x={-110} y={-55} width={220} height={200} rx={18} fill={C.panel} stroke={C.dim} strokeWidth={4} />
          {[-15, 15, 45].map((y) => <path key={y} d={`M -72 ${y} H 70`} stroke={C.dim} strokeWidth={7} strokeLinecap="round" />)}
          <path d="M -60 90 L -5 90 M 25 90 H 75" stroke={C.orange} strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* Error slips do not transform into a confidence meter. */}
        <g opacity={doubt * (1 - success)}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${570 + i * 95} ${965 - i * 32}) rotate(${(i - 1) * (8 + 4 * pulse(t))})`}>
              <rect x={-57} y={-48} width={114} height={96} rx={15} fill={C.panel} stroke={C.grey} strokeWidth={4} />
              <path d="M -19 -18 L 19 18 M 19 -18 L -19 18" stroke={C.red} strokeWidth={6} />
            </g>
          ))}
        </g>
        <SpeechPath x={220} y={425} t={t} missing={1} repair={repair} on={success} />
        <path d="M 250 980 Q 445 1040 745 950 L 725 950 M 745 950 L 738 970" fill="none" stroke={C.orange} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - success} />
        <circle cx={925} cy={790} r={28 + 3 * pulse(t)} stroke={C.red} strokeWidth={4} fill="none" opacity={caution} />
      </Canvas>
      <Example />
    </Backdrop>
  );
};

// Scene 4: a familiar toast -> one friend's rehearsal -> inspect prediction and outcome.
const Rehearsal: React.FC<{ m: Moments }> = ({ m }) => {
  const t = useT();
  const friend = ramp(t, m.friend, 0.8);
  const predict = ramp(t, m.predict, 0.5);
  const outcome = ramp(t, m.outcome, 0.5);
  const mistake = ramp(t, m.mistake, 0.4);
  const continued = ramp(t, m.continued, 0.9);
  const note = ramp(t, m.helped, 0.7);
  const reuse = ramp(t, m.repeat, 0.9);
  return (
    <Backdrop>
      <Tag text="Ի՞նչ կլինի, ի՞նչ եղավ" x={540} y={285} size={44} opacity={predict * (1 - note)} />
      <Tag text="Ի՞նչն օգնեց շարունակել" x={540} y={285} size={44} opacity={note} />
      <Canvas>
        <g opacity={1 - friend}>
          <rect x={180} y={835} width={720} height={55} rx={22} fill={C.panel} stroke={C.grey} strokeWidth={5} />
          <path d="M 230 890 V 1005 M 850 890 V 1005" stroke={C.grey} strokeWidth={12} />
          {[330, 540, 750].map((x) => <ellipse key={x} cx={x} cy={846} rx={50} ry={12} fill="none" stroke={C.ink} strokeWidth={4} />)}
          <g opacity={ramp(t, m.toast, 0.4)} transform={`translate(660 ${700 - 12 * gesture(t, m.toast)})`}>
            <path d="M -35 -20 Q -40 55 0 55 Q 40 55 35 -20 Z M 0 55 V 105 M -25 105 H 25" fill={C.panel} stroke={C.ink} strokeWidth={5} />
          </g>
        </g>
        <Speaker x={340} y={650} t={t} scale={0.9} worry={0.85} speaking={0.6} />
        <g opacity={friend}><Speaker x={785} y={690} t={t} scale={0.72} speaking={0.2} /></g>
        <SpeechPath x={230} y={370} t={t} missing={mistake} repair={continued} on={friend} />
        <g opacity={gesture(t, m.continued)} fill="none" stroke={C.blue} strokeWidth={4} strokeLinecap="round">
          <path d="M 382 680 Q 415 665 428 683 M 385 694 Q 420 691 431 710" />
        </g>
        <g transform="translate(160 870)" opacity={predict}>
          <rect width={760} height={190} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={4} />
          <path d="M 380 20 V 170" stroke={C.grey} strokeWidth={3} />
          <path d="M 50 125 L 80 100 L 110 130 L 140 95 L 175 130 L 205 105 L 240 125" fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" />
          <g opacity={outcome}>
            <path d="M 425 120 H 510 M 580 120 H 710" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <path d="M 510 120 Q 545 175 580 120" fill="none" stroke={C.orange} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - continued} />
            <ellipse cx={545} cy={132} rx={65} ry={40} fill="none" stroke={C.orange} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - note} />
          </g>
        </g>
        <g transform={`translate(${lerp(705, 575, reuse)} ${lerp(1000, 755, reuse)}) rotate(${-20 + 20 * reuse})`} opacity={note}>
          <path d="M -30 20 L 30 -40 L 43 -27 L -17 33 L -36 39 Z" fill={C.orange} stroke={C.ink} strokeWidth={3} />
        </g>
      </Canvas>
      <Tag text="սպասում" x={350} y={915} width={330} size={32} color={C.dim} opacity={predict} />
      <Tag text="ի՞նչ եղավ" x={730} y={915} width={330} size={32} color={C.ink} opacity={outcome} />
      <Example />
    </Backdrop>
  );
};

// All animated time clamps before the narration ends; the end tail is completely static.
const Close: React.FC<{ m: Moments }> = ({ m }) => {
  const t = useT();
  const still = Math.min(t, m.freeze);
  const step = ramp(still, m.step, Math.max(0.2, m.freeze - m.step - 0.1), easeInOut);
  return (
    <Backdrop>
      <Tag text="Ընտրի՛ր մի փոքր քայլ" x={540} y={330} size={52} opacity={ramp(still, m.choose, 0.5)} />
      <Canvas>
        <path d="M 210 970 H 495 V 935 H 850" fill="none" stroke={C.dim} strokeWidth={7} strokeLinejoin="round" />
        <Speaker x={lerp(330, 455, step)} y={lerp(795, 760, step)} t={still} worry={0.85} speaking={0.2} />
        <Microphone x={800} y={721} />
        <g transform={`translate(${lerp(480, 605, step)} ${lerp(835, 800, step)}) rotate(${-8 * (1 - ramp(still, m.today, 0.2))})`}>
          <rect width={90} height={65} rx={10} fill={C.panel} stroke={C.orange} strokeWidth={4} />
          <path d="M 15 33 Q 45 70 75 28" fill="none" stroke={C.orange} strokeWidth={5} />
        </g>
      </Canvas>
    </Backdrop>
  );
};

type Group = { name: string; from: number; to: number; render: () => React.ReactNode };
const GROUPS: Group[] = [
  { name: "water+name", from: S.beat("water").start, to: S.slotEnd("name", TAIL_S), render: () => {
    const g0 = S.beat("water").start;
    return <Water m={{ first: rel(g0, S.at("water", "առաջին")), next: rel(g0, S.at("water", "Հաջորդ")), relief: rel(g0, S.at("water", "թեթևանում")),
      sated: rel(g0, S.at("water", "անցնում")), name: rel(g0, S.at("name", "նվազող", 0)), each: rel(g0, S.at("name", "ամեն")),
      precise: rel(g0, S.at("name", "սահմանային")), extra: rel(g0, S.at("name", "հավելյալ")), source: rel(g0, S.beat("name").start) }} />;
  } },
  { name: "turn+distinction", from: S.beat("turn").start, to: S.slotEnd("distinction", TAIL_S), render: () => {
    const g0 = S.beat("turn").start;
    return <Speaking m={{ ask: rel(g0, S.at("turn", "կարո՞ղ")), public: rel(g0, S.at("turn", "հանրության")), forgot: rel(g0, S.at("turn", "մոռացել")),
      continue: rel(g0, S.at("turn", "շարունակել")), analogy: rel(g0, S.at("distinction", "նմանություն")), learn: rel(g0, S.at("distinction", "վարժվելու")),
      cope: rel(g0, S.at("distinction", "կհաղթահարես")), fear: rel(g0, S.at("distinction", "վախդ")) }} />;
  } },
  { name: "evidence+doubt", from: S.beat("evidence").start, to: S.slotEnd("doubt", TAIL_S), render: () => {
    const g0 = S.beat("evidence").start;
    return <Evidence m={{ study: rel(g0, S.at("evidence", "փորձերում")), exercise: rel(g0, S.at("evidence", "վարժությունները")),
      doubt: rel(g0, S.at("doubt", "Միայն")), success: rel(g0, S.at("doubt", "Հաջող")), overcome: rel(g0, S.at("doubt", "հաղթահարելն")), promise: rel(g0, S.at("doubt", "խոստում")) }} />;
  } },
  { name: "practice+learn", from: S.beat("practice").start, to: S.slotEnd("learn", TAIL_S), render: () => {
    const g0 = S.beat("practice").start;
    return <Rehearsal m={{ toast: rel(g0, S.at("practice", "կենաց")), friend: rel(g0, S.at("practice", "ընկերոջդ")), predict: rel(g0, S.at("practice", "Նախապես")),
      outcome: rel(g0, S.at("practice", "Հետո")), mistake: rel(g0, S.at("learn", "շփոթվեցիր")), continued: rel(g0, S.at("learn", "շարունակեցիր")),
      helped: rel(g0, S.at("learn", "օգնեց")), repeat: rel(g0, S.at("learn", "կրկնի՛ր")) }} />;
  } },
  { name: "close", from: S.beat("close").start, to: S.slotEnd("close", TAIL_S), render: () => {
    const g0 = S.beat("close").start;
    return <Close m={{ choose: rel(g0, S.at("close", "ընտրի՛ր")), step: rel(g0, S.at("close", "քայլ")), today: rel(g0, S.at("close", "այսօր")), freeze: rel(g0, S.beat("close").end) - 0.2 }} />;
  } },
];

export const DiminishingReturns: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {GROUPS.map((g) => {
      const from = Math.round(g.from * DIMINISHING_RETURNS_FPS);
      const durationInFrames = Math.round(g.to * DIMINISHING_RETURNS_FPS) - from;
      return <Sequence key={g.name} name={g.name} from={from} durationInFrames={durationInFrames}>{g.render()}</Sequence>;
    })}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`diminishing_returns/${S.audio}`)} />
  </AbsoluteFill>
);
