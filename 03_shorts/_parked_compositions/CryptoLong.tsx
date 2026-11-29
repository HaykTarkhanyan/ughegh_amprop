// Parked until crypto_long has a voiced, synced LANDSCAPE timeline. Move unchanged to src/series/.
// Six parts follow PLAN.md. Paint cans, people and deforming swirls adapt CryptoPaint's drawings.
// All times below are absolute spoken-word times; sequence rounding is included in useStoryT.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import TL from "../data/crypto_long.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop, CheckMark, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { Card, Tag, useT } from "./parts";

const S = loadTimeline(TL, "crypto_long", "landscape");
export const CRYPTO_LONG_FPS = 30;
const TAIL_S = 1.5;
export const CRYPTO_LONG_FRAMES = Math.ceil((S.duration + TAIL_S) * CRYPTO_LONG_FPS);

// Every narrative change has a literal, checkable prefix. Repeated prefixes have zero-based occurrences.
const Q = {
  hook: {
    phone: S.at("hook", "հեռախոսը"),
    secret: S.at("hook", "գաղտնիք", 0),
    site: S.at("hook", "Կայքի"),
    connection: S.at("hook", "կապի"),
    key: S.at("hook", "բանալի"),
    eyes: S.at("hook", "բաց"),
    ask: S.at("hook", "Ինչպե՞ս"),
    open: S.at("hook", "բոլորի"),
  },
  old: {
    letter: S.at("old_way", "նամակի"),
    key: S.at("old_way", "բանալին"),
    army: S.at("old_way", "Բանակներն"),
    bank: S.at("old_way", "բանկերը"),
    courier: S.at("old_way", "սուրհանդակներ"),
    book: S.at("old_way", "գրքերով"),
    capture: S.at("old_way", "թշնամու"),
    reset: S.at("old_way", "նորից"),
  },
  net: {
    network: S.at("internet", "համացանցում"),
    none: S.at("internet", "չկա"),
    sites: S.at("internet", "կայքի"),
    key: S.at("internet", "Բանալին"),
    open: S.at("internet", "բաց"),
    listen: S.at("internet", "լսում"),
  },
  name: { source: S.at("name", "Մաթեմատիկոսները"), paint: S.at("name", "ներկերով"), numbers: S.at("name", "թվերով") },
  setup: {
    ani: S.at("setup", "Անին"),
    aram: S.at("setup", "Արամն"),
    shared: S.at("setup", "ընդհանուր"),
    eva: S.at("setup", "Եվան"),
    send: S.at("setup", "ուղարկում"),
  },
  common: { public: S.at("common", "բաց"), yellow: S.at("common", "դեղին"), eva: S.at("common", "Եվան") },
  secrets: {
    choose: S.at("secrets", "ընտրում"),
    hide: S.at("secrets", "գաղտնի"),
    red: S.at("secrets", "կարմիր"),
    blue: S.at("secrets", "կապույտ"),
  },
  mix: {
    stir: S.at("mix_send", "խառնում"),
    send: S.at("mix_send", "ուղարկում", 0),
    orange: S.at("mix_send", "նարնջագույն"),
    green: S.at("mix_send", "կանաչ"),
    copy: S.at("mix_send", "Եվան"),
  },
  final: {
    add: S.at("final", "ավելացնում", 0),
    red: S.at("final", "կարմիր", 0),
    blue: S.at("final", "կապույտ", 0),
    same: S.at("final", "շագանակագույնը"),
    recipe: S.at("final", "դեղին"),
  },
  eve: {
    focus: S.at("eve", "Եվա՞ն"),
    yellow: S.at("eve", "դեղին,"),
    orange: S.at("eve", "նարնջագույն", 0),
    green: S.at("eve", "կանաչ"),
    pour: S.at("eve", "խառնի"),
    muddy: S.at("eve", "դեղնավուն"),
    more: S.at("eve", "դեղինն"),
    pull: S.at("eve", "հանել"),
    easy: S.at("eve", "հեշտ"),
    hard: S.at("eve", "անհնար"),
  },
  analogy: {
    tag: S.at("analogy_limit", "համեմատություն"),
    numbers: S.at("analogy_limit", "թվեր"),
    calc: S.at("analogy_limit", "հաշվարկ"),
    easy: S.at("analogy_limit", "հեշտ"),
    hard: S.at("analogy_limit", "դժվար"),
    dial: S.at("analogy_limit", "ժամացույցի"),
  },
  clock: {
    ten: S.at("clock", "10-ին"),
    five: S.at("clock", "5"),
    three: S.at("clock", "3-ն"),
    fifteen: S.at("clock", "15-ը"),
    circle: S.at("clock", "շրջանով"),
    remainder: S.at("clock", "մնացորդը"),
    twelve: S.at("clock", "12-ի"),
    prime: S.at("clock", "պարզ"),
  },
  power: {
    dial: S.at("power", "23"),
    five: S.at("power", "5", 0),
    multiply: S.at("power", "բազմապատկում"),
    exponent: S.at("power", "աստիճան"),
    easy: S.at("power", "հեշտ"),
    result: S.at("power", "վերջնական"),
    guess: S.at("power", "գուշակել"),
    jumps: S.at("power", "ցատկոտում"),
  },
  toy: {
    five: S.at("toy", "5", 0),
    modulus: S.at("toy", "23", 0),
    six: S.at("toy", "6", 0),
    fifteen: S.at("toy", "15", 0),
    aniCalc: S.at("toy", "5-ը"),
    eight: S.at("toy", "8։"),
    aramCalc: S.at("toy", "Արամը", 0),
    nineteen: S.at("toy", "19։", 0),
    send: S.at("toy", "ուղարկում"),
    aniFinal: S.at("toy", "19-ը"),
    aramFinal: S.at("toy", "8-ը՝"),
    two: S.at("toy", "2։"),
  },
  back: {
    eva: S.at("backwards", "Եվան"),
    five: S.at("backwards", "5,"),
    modulus: S.at("backwards", "23,"),
    eight: S.at("backwards", "8", 0),
    nineteen: S.at("backwards", "19"),
    target: S.at("backwards", "2-ը"),
    six: S.at("backwards", "6-ը"),
    question: S.at("backwards", "գտնելն"),
    try: S.at("backwards", "Փոքր"),
    big: S.at("backwards", "հարյուրավոր"),
    chosen: S.at("backwards", "ճիշտ"),
    classical: S.at("backwards", "սովորական"),
    hard: S.at("backwards", "Գործնականում"),
  },
  history: {
    folder: S.at("history", "բրիտանական"),
    secret: S.at("history", "գաղտնի", 0),
    idea: S.at("history", "1970"),
    exchange: S.at("history", "փոխանակումն"),
    closed: S.at("history", "գաղտնի", 1),
    publish: S.at("history", "1997"),
    ellis: S.at("history", "Ջեյմս"),
    death: S.at("history", "մահացավ"),
    month: S.at("history", "ամիս"),
  },
  mitm: {
    eva: S.at("mitm", "Եվան"),
    middle: S.at("mitm", "մեջտեղում"),
    fakeAram: S.at("mitm", "Արամ,"),
    fakeAni: S.at("mitm", "Անի։"),
    checks: S.at("mitm", "կկարծեն"),
    reveal: S.at("mitm", "Եվայի"),
  },
  cert: {
    identity: S.at("certificates", "ում"),
    site: S.at("certificates", "Կայքերն"),
    paper: S.at("certificates", "վկայականներ"),
    signature: S.at("certificates", "ստորագրությամբ"),
    authority: S.at("certificates", "վստահելի"),
    browser: S.at("certificates", "բրաուզերը"),
    check: S.at("certificates", "ստուգում"),
  },
  quantum: {
    condition: S.at("quantum", "Եթե"),
    chip: S.at("quantum", "քվանտային"),
    reverse: S.at("quantum", "հետ"),
    standard: S.at("quantum", "ստանդարտացվել"),
    newLock: S.at("quantum", "նոր", 0),
    different: S.at("quantum", "այլ"),
    browsers: S.at("quantum", "բրաուզերներ"),
    old: S.at("quantum", "հին"),
    fresh: S.at("quantum", "նոր", 1),
    together: S.at("quantum", "միասին"),
  },
  close: {
    secret: S.at("takeaway", "Գաղտնիքը"),
    open: S.at("takeaway", "բաց"),
    mix: S.at("takeaway", "Խառնելը"),
    easy: S.at("takeaway", "հեշտ"),
    separate: S.at("takeaway", "բաժանելը"),
    hard: S.at("takeaway", "գործնականում"),
    impossible: S.at("takeaway", "անհնար"),
  },
};

const useStoryT = (key: string) => useT() + Math.round(S.beat(key).start * CRYPTO_LONG_FPS) / CRYPTO_LONG_FPS;
const on = (t: number, cue: number, duration = 0.4) => ramp(t, cue, duration);
const between = (t: number, a: number, b: number) => on(t, a) * (1 - on(t, b));
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a: string, b: string, k: number) =>
  `rgb(${hex(a)
    .map((v, i) => Math.round(lerp(v, hex(b)[i], k)))
    .join(",")})`;
// Pigment hues are derived only from theme tokens. These are illustrative swatches, not a physical RGB model.
const P = {
  yellow: C.orange,
  red: C.red,
  blue: C.blue,
  orange: blend(C.orange, C.red, 0.35),
  green: C.green,
  brown: blend(C.khaki, C.red, 0.35),
  muddy: blend(C.khaki, C.orange, 0.55),
};
const powMod = (base: number, exponent: number, modulus = 23) => {
  let n = 1;
  for (let i = 0; i < exponent; i++) n = (n * base) % modulus;
  return n;
};
const A = 6,
  B = 15,
  GA = powMod(5, A),
  GB = powMod(5, B),
  SHARED = powMod(GB, A);
const POWERS = Array.from({ length: 6 }, (_, i) => powMod(5, i + 1));
// A real 664-digit Mersenne prime used as an illustration of scale, not recommended protocol parameters.
const LARGE_PRIME = (BigInt(2) ** BigInt(2203) - BigInt(1)).toString();
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
    {children}
  </svg>
);
const Source: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) => (
  <Label text={text} x={960} y={52} width={1700} size={30} color={C.dim} opacity={opacity} />
);
const T: React.FC<{ text: React.ReactNode; x?: number; y: number; size?: number; color?: string; opacity?: number; width?: number }> = ({
  text,
  x = 960,
  y,
  size = 38,
  color = C.ink,
  opacity = 1,
  width = 700,
}) => <Tag text={text} x={x} y={y} size={size} color={color} opacity={opacity} width={width} />;

const KeyGlyph: React.FC<{ x: number; y: number; color?: string; opacity?: number; scale?: number }> = ({
  x,
  y,
  color = C.orange,
  opacity = 1,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
    <circle cx={-25} r={20} />
    <path d="M -5 0 H 54 M 30 0 V 16 M 48 0 V 12" />
  </g>
);
const Lock: React.FC<{ x: number; y: number; color?: string; grid?: boolean; opacity?: number }> = ({
  x,
  y,
  color = C.orange,
  grid = false,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <path d="M -35 -30 V -58 A 35 35 0 0 1 35 -58 V -30" fill="none" stroke={color} strokeWidth={10} />
    <rect x={-60} y={-30} width={120} height={100} rx={14} fill={C.panel} stroke={color} strokeWidth={5} />
    {grid ? (
      Array.from({ length: 4 }, (_, i) => (
        <g key={i} stroke={color} strokeWidth={2}>
          <path d={`M ${-40 + i * 27} -15 V 55 M -45 ${-12 + i * 21} H 45`} />
        </g>
      ))
    ) : (
      <circle cy={15} r={10} fill={color} />
    )}
  </g>
);
const Person: React.FC<{ x: number; y: number; name: string; color: string; opacity?: number; eye?: boolean }> = ({
  x,
  y,
  name,
  color,
  opacity = 1,
  eye = false,
}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <circle r={38} fill={color} />
    <path d="M -62 112 Q -60 48 0 48 Q 60 48 62 112 Z" fill={color} />
    <text y={151} textAnchor="middle" fontFamily={FONT} fontSize={34} fontWeight={800} fill={C.ink}>
      {name}
    </text>
    {eye ? (
      <g transform="translate(0 -70)">
        <path d="M -42 0 Q 0 -30 42 0 Q 0 30 -42 0 Z" fill={C.ink} />
        <circle r={12} fill={C.panel} />
      </g>
    ) : null}
  </g>
);
const Can: React.FC<{ x: number; y: number; color: string; opacity?: number; lock?: number; scale?: number; tilt?: number }> = ({
  x,
  y,
  color,
  opacity = 1,
  lock = 0,
  scale = 1,
  tilt = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`} opacity={opacity}>
    <rect x={-34} y={-40} width={68} height={80} rx={8} fill={C.ink} stroke={C.grey} strokeWidth={3} />
    <ellipse cy={-40} rx={34} ry={10} fill={color} stroke={C.grey} strokeWidth={3} />
    <rect x={-34} y={-6} width={68} height={22} fill={color} />
    {lock > 0 ? (
      <g transform="translate(32 -48)" opacity={lock}>
        <rect x={-14} y={-4} width={28} height={24} rx={4} fill={C.ink} />
        <path d="M -8 -4 V -12 A 8 8 0 0 1 8 -12 V -4" stroke={C.ink} strokeWidth={4} fill="none" />
      </g>
    ) : null}
  </g>
);
const Blob: React.FC<{ x: number; y: number; r?: number; color: string; t: number; opacity?: number; stretch?: number }> = ({
  x,
  y,
  r = 42,
  color,
  t,
  opacity = 1,
  stretch = 1,
}) => {
  const pts = Array.from({ length: 18 }, (_, i) => {
    const a = (i * Math.PI) / 9,
      rr = r * (1 + 0.07 * Math.sin(t * 3 + i * 1.7));
    return `${rr * Math.cos(a) * stretch},${(rr * Math.sin(a)) / Math.sqrt(stretch)}`;
  });
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <polygon points={pts.join(" ")} fill={color} stroke={C.panel} strokeWidth={3} strokeLinejoin="round" />
      <path
        d={`M ${-r * 0.6} 0 Q 0 ${-r * 0.7 * Math.sin(t * 2)} ${r * 0.6} 0`}
        fill="none"
        stroke={C.ink}
        strokeOpacity={0.25}
        strokeWidth={3}
      />
    </g>
  );
};
const Arrow: React.FC<{ x1: number; x2: number; y: number; color?: string; dashed?: boolean; opacity?: number; phase?: number }> = ({
  x1,
  x2,
  y,
  color = C.orange,
  dashed = false,
  opacity = 1,
  phase = 0,
}) => (
  <g opacity={opacity} stroke={color} strokeWidth={5} fill="none">
    <path d={`M ${x1} ${y} H ${x2}`} strokeDasharray={dashed ? "13 10" : undefined} strokeDashoffset={-phase * 22} />
    <path d={`M ${x2 - Math.sign(x2 - x1) * 22} ${y - 14} L ${x2} ${y} L ${x2 - Math.sign(x2 - x1) * 22} ${y + 14}`} />
  </g>
);
const Benches: React.FC = () => (
  <g stroke={C.grey} strokeWidth={5}>
    <path d="M 170 745 H 510 M 200 745 V 830 M 480 745 V 830 M 1410 745 H 1750 M 1440 745 V 830 M 1720 745 V 830" />
    <path d="M 850 395 H 1070 M 870 395 V 435 M 1050 395 V 435" />
  </g>
);
const PhoneSite: React.FC<{ t: number; opacity?: number; keys?: number }> = ({ t, opacity = 1, keys = 0 }) => (
  <g opacity={opacity}>
    <rect x={220} y={325} width={220} height={350} rx={34} fill={C.panel} stroke={C.dim} strokeWidth={5} />
    <path d="M 290 352 H 370 M 300 648 H 360" stroke={C.dim} strokeWidth={7} strokeLinecap="round" />
    <rect x={1450} y={350} width={270} height={300} rx={24} fill={C.panel} stroke={C.dim} strokeWidth={5} />
    {[400, 475, 550].map((y, i) => (
      <g key={y}>
        <rect x={1480} y={y} width={210} height={45} rx={8} fill={C.bg2} />
        <circle cx={1650} cy={y + 22} r={7} fill={C.orange} opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />
      </g>
    ))}
    <KeyGlyph x={330} y={740} opacity={keys} />
    <KeyGlyph x={1580} y={740} opacity={keys} />
  </g>
);
const Messages: React.FC<{ t: number; x1?: number; x2?: number; y?: number; opacity?: number }> = ({
  t,
  x1 = 480,
  x2 = 1400,
  y = 515,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    <path d={`M ${x1} ${y} H ${x2}`} stroke={C.grey} strokeWidth={3} strokeDasharray="10 9" />
    {[0, 1, 2, 3].map((i) => {
      const u = (((t * 0.22 + i / 4) % 1) + 1) % 1;
      const x = lerp(x1, x2, i % 2 ? 1 - u : u),
        yy = y + (i % 2 ? 48 : -48);
      return (
        <g key={i} transform={`translate(${x} ${yy})`}>
          <rect x={-45} y={-24} width={90} height={48} rx={9} fill={C.panel} stroke={C.orange} strokeWidth={2} />
          <path d="M -28 -7 H 28 M -28 7 H 17" stroke={C.ink} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);
const PrimeStrip: React.FC<{ t: number; cue: number; y: number }> = ({ t, cue, y }) => (
  <div
    style={{
      position: "absolute",
      left: 180,
      top: y,
      width: 1560,
      overflow: "hidden",
      opacity: on(t, cue),
      fontFamily: FONT,
      color: C.dim,
      fontSize: 34,
      fontWeight: 650,
    }}
  >
    <div style={{ whiteSpace: "nowrap", transform: `translateX(${-Math.max(0, t - cue) * 120}px)` }}>{LARGE_PRIME}</div>
  </div>
);

// 1. Hook and problem: public traffic -> vulnerable courier -> public traffic at internet scale.
const HookProblem: React.FC = () => {
  const t = useStoryT("hook"),
    h = Q.hook,
    o = Q.old,
    n = Q.net;
  const old = t >= S.beat("old_way").start && t < S.beat("internet").start;
  const net = t >= S.beat("internet").start;
  const travel = ramp(t, o.courier, Math.max(0.4, o.capture - o.courier), easeInOut);
  const caught = on(t, o.capture),
    restart = on(t, o.reset);
  const cx = lerp(500, 1290, travel) - restart * 790;
  return (
    <Backdrop>
      <Svg>
        {!old ? (
          <>
            <PhoneSite t={t} keys={net ? on(t, n.key) : 0.45 * on(t, h.secret) + 0.55 * on(t, h.key)} />
            <Messages t={t} opacity={net ? 1 : 1 - 0.35 * on(t, h.key)} />
            <text x={960} y={350} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={C.orange}>
              ?
            </text>
            {[680, 960, 1240].map((x, i) => (
              <g key={x} opacity={net ? on(t, n.listen) : on(t, h.eyes)} transform={`translate(${x} ${220 + (i % 2) * 35})`}>
                <path d="M -38 0 Q 0 -28 38 0 Q 0 28 -38 0 Z" fill="none" stroke={C.dim} strokeWidth={4} />
                <circle cx={8 * Math.sin(t * 2)} r={10} fill={C.ink} />
              </g>
            ))}
            {net ? (
              <>
                {Array.from({ length: 18 }, (_, i) => {
                  const x = 530 + (i % 9) * 108,
                    y = 710 + Math.floor(i / 9) * 100;
                  return (
                    <g key={i} opacity={on(t, n.sites + i * 0.025)}>
                      <path d={`M 960 515 L ${x} ${y}`} stroke={C.grey} strokeWidth={2} />
                      <rect x={x - 22} y={y - 31} width={44} height={62} rx={8} fill={C.panel} stroke={C.blue} strokeWidth={2} />
                      <circle cx={x} cy={y} r={4 + 2 * Math.sin(t * 3 + i)} fill={C.orange} />
                    </g>
                  );
                })}
                <g opacity={between(t, n.network, n.key)}>
                  <Can x={960} y={525} color={C.khaki} />
                  <path d="M 910 475 L 1010 575 M 1010 475 L 910 575" stroke={C.red} strokeWidth={9} opacity={on(t, n.none)} />
                </g>
              </>
            ) : null}
          </>
        ) : (
          <>
            <path d="M 140 410 Q 400 200 700 380 T 1220 390 T 1780 340 V 760 Q 1430 870 1110 730 T 500 780 L 140 700 Z" fill={C.panel} />
            <path
              d="M 380 600 Q 850 300 1500 560"
              stroke={C.dim}
              strokeWidth={4}
              fill="none"
              strokeDasharray="12 10"
              strokeDashoffset={-t * 16}
            />
            <g opacity={on(t, o.army)}>
              <path
                d="M 260 485 V 390 H 400 V 485 M 260 415 H 400 M 290 390 V 350 H 320 V 390 M 345 390 V 350 H 375 V 390"
                stroke={C.grey}
                strokeWidth={7}
                fill="none"
              />
            </g>
            <g opacity={on(t, o.bank)}>
              <path d="M 1450 390 L 1580 320 L 1710 390 Z M 1450 520 H 1710" stroke={C.grey} strokeWidth={7} fill="none" />
              {[1490, 1580, 1670].map((x) => (
                <path key={x} d={`M ${x} 400 V 510`} stroke={C.grey} strokeWidth={12} />
              ))}
            </g>
            <g opacity={on(t, o.letter)} transform={`translate(${450 + Math.sin(t) * 12} 690)`}>
              <rect x={-55} y={-40} width={110} height={80} rx={8} fill={C.panel} stroke={C.orange} strokeWidth={4} />
              <path d="M -55 -40 L 0 0 L 55 -40" fill="none" stroke={C.orange} strokeWidth={4} />
              <KeyGlyph x={0} y={110} scale={0.65} opacity={on(t, o.key)} />
            </g>
            <g transform={`translate(${cx} ${520 - 30 * Math.sin(travel * Math.PI)})`} opacity={on(t, o.courier)}>
              <circle cy={-90} r={25} fill={C.ink} />
              <path d="M -22 -60 H 22 L 20 8 H -20 Z" fill={C.ink} />
              <path
                d={`M -12 8 L ${-20 + 10 * Math.sin(t * 8)} 60 M 12 8 L ${20 - 10 * Math.sin(t * 8)} 60`}
                stroke={C.ink}
                strokeWidth={9}
              />
              <rect x={28 + caught * 120} y={-20} width={90} height={65} rx={8} fill={caught > 0 ? C.red : C.khaki} />
              <g opacity={on(t, o.book)}>
                <path
                  d={`M ${48 + caught * 120} -10 V 32 M ${62 + caught * 120} -5 H ${99 + caught * 120} M ${62 + caught * 120} 8 H ${99 + caught * 120}`}
                  stroke={C.bg}
                  strokeWidth={4}
                />
              </g>
            </g>
            <g opacity={caught}>
              <path d="M 1460 470 Q 1390 440 1360 510 L 1300 540" stroke={C.red} strokeWidth={30} strokeLinecap="round" fill="none" />
              <path
                d="M 820 700 Q 960 790 1100 700 M 1080 680 L 1100 700 L 1070 715"
                stroke={C.red}
                strokeWidth={7}
                fill="none"
                opacity={restart}
              />
            </g>
          </>
        )}
      </Svg>
      {!old && !net ? (
        <>
          <Source text="TLS 1.3 · RFC 8446 §4.2.9 · BoringSSL / NSS" />
          <T text="Քո հեռախոսը" x={330} y={285} width={300} opacity={on(t, h.phone)} />
          <T text="Կայքի հետ" x={1580} y={285} width={300} opacity={on(t, h.site)} />
          <T text="նոր անվտանգ կապ" y={650} color={C.orange} opacity={on(t, h.connection)} />
          <T text="Ինչպե՞ս կարելի է գաղտնիք ստեղծել" y={840} size={46} width={1500} opacity={on(t, h.ask)} />
          <T text="բոլորի աչքի առաջ" y={900} color={C.orange} opacity={on(t, h.open)} />
        </>
      ) : null}
      {old ? <T text="նորից" y={820} color={C.red} opacity={restart} /> : null}
      {net ? <T text="բաց զրույցում" y={190} color={C.orange} opacity={on(t, n.open)} /> : null}
    </Backdrop>
  );
};

// 2. Paint: same workbenches as the Short, spread across the landscape frame.
const PaintPart: React.FC = () => {
  const t = useStoryT("name"),
    c = Q.common,
    s = Q.secrets,
    m = Q.mix,
    f = Q.final,
    e = Q.eve;
  const setup = on(t, Q.setup.ani),
    eva = on(t, Q.setup.eva),
    yellow = on(t, c.yellow);
  const stir = on(t, m.stir, 1),
    sent = ramp(t, m.send, Math.max(0.4, m.copy - m.send - 0.1), easeInOut);
  const eve = on(t, e.focus),
    same = on(t, f.same),
    copies = on(t, m.copy);
  const orangeX = lerp(340, 1580, sent),
    greenX = lerp(1580, 340, sent);
  const addR = on(t, f.red, 0.9),
    addB = on(t, f.blue, 0.9),
    pour = on(t, e.pour, 1.2);
  const pull = t >= e.pull ? Math.max(0, Math.sin((t - e.pull) * 3)) : 0;
  return (
    <Backdrop>
      <Source text="Diffie & Hellman, «New Directions in Cryptography», 1976" opacity={between(t, Q.name.source, Q.setup.ani)} />
      <Svg>
        <g opacity={1 - setup}>
          <PhoneSite t={t} opacity={0.3 * (1 - on(t, Q.name.paint))} keys={1} />
          <KeyGlyph x={960} y={680} />
          <Can x={650} y={510} color={P.yellow} scale={1.8} opacity={on(t, Q.name.paint)} />
          <g opacity={on(t, Q.name.numbers)}>
            <circle cx={1270} cy={510} r={115} stroke={C.blue} strokeWidth={5} fill={C.panel} />
            <path d={`M 1270 510 L ${1270 + 90 * Math.sin(t)} ${510 - 90 * Math.cos(t)}`} stroke={C.blue} strokeWidth={5} />
          </g>
        </g>
        <g opacity={setup * (1 - eve)}>
          <Benches />
          <Person x={340} y={315} name="Անի" color={P.red} />
          <Person x={1580} y={315} name="Արամ" color={P.blue} opacity={on(t, Q.setup.aram)} />
          <Person x={960} y={205} name="Եվա" color={C.dim} opacity={eva} eye />
          <path d="M 500 580 H 1420" stroke={C.grey} strokeWidth={3} strokeDasharray="12 10" opacity={on(t, Q.setup.shared)} />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={lerp(540, 1380, ((t - c.public) * 0.15 + i / 3 + 10) % 1)}
              cy={580}
              r={5}
              fill={C.orange}
              opacity={between(t, c.public, m.stir) * 0.6}
            />
          ))}
          <Messages t={t} x1={540} x2={1380} y={580} opacity={between(t, Q.setup.send, c.yellow) * 0.5} />
          <Can x={lerp(960, 270, yellow)} y={lerp(580, 675, yellow)} color={P.yellow} opacity={yellow} />
          <Can x={lerp(960, 1650, yellow)} y={lerp(580, 675, yellow)} color={P.yellow} opacity={yellow} />
          <Can x={900} y={430} color={P.yellow} scale={0.72} opacity={on(t, c.eva)} />
          {[410, 1510].map((x) => (
            <g key={x} opacity={on(t, s.choose)}>
              <path d={`M ${x - 45} 620 V 720 H ${x + 45} V 620`} stroke={C.grey} strokeWidth={5} fill={C.bg2} />
              <Lock x={x} y={670} opacity={between(t, s.hide, x < 960 ? s.red : s.blue)} />
            </g>
          ))}
          <Can x={410} y={675} color={P.red} opacity={on(t, s.red)} lock={1} tilt={-30 * addR} />
          <Can x={1510} y={675} color={P.blue} opacity={on(t, s.blue)} lock={1} tilt={30 * addB} />
          <g opacity={stir * (1 - addB)}>
            <Blob x={orangeX} y={580 - 85 * Math.sin(sent * Math.PI)} color={t >= m.orange ? P.orange : P.yellow} t={t} />
            <circle cx={orangeX + 15 * Math.sin(t * 4)} cy={580 + 15 * Math.cos(t * 4)} r={10} fill={P.red} opacity={1 - on(t, m.orange)} />
          </g>
          <g opacity={stir * (1 - addR)}>
            <Blob x={greenX} y={580 + 85 * Math.sin(sent * Math.PI)} color={t >= m.green ? P.green : P.yellow} t={t + 1} />
            <circle cx={greenX + 15 * Math.sin(t * 4)} cy={580 + 15 * Math.cos(t * 4)} r={10} fill={P.blue} opacity={1 - on(t, m.green)} />
          </g>
          <Blob x={970} y={430} r={26} color={P.orange} opacity={copies} t={t} />
          <Blob x={1040} y={430} r={26} color={P.green} opacity={copies} t={t + 1} />
          <Blob x={340} y={580} r={50} color={same ? P.brown : P.green} t={t} opacity={on(t, f.add)} />
          <Blob x={1580} y={580} r={50} color={same ? P.brown : P.orange} t={t + 1} opacity={on(t, f.add)} />
          <path
            d="M 400 650 Q 420 590 340 580"
            stroke={P.red}
            strokeWidth={12}
            fill="none"
            strokeDasharray="8 12"
            strokeDashoffset={-t * 24}
            opacity={addR * (1 - same)}
          />
          <path
            d="M 1520 650 Q 1500 590 1580 580"
            stroke={P.blue}
            strokeWidth={12}
            fill="none"
            strokeDasharray="8 12"
            strokeDashoffset={-t * 24}
            opacity={addB * (1 - same)}
          />
          {[340, 1580].map((x) => (
            <g key={x} opacity={same}>
              <circle cx={x} cy={580} r={65 + 3 * Math.sin(t * 2)} fill="none" stroke={C.orange} strokeWidth={3} />
              <KeyGlyph x={x} y={815} />
            </g>
          ))}
          <path d="M 880 790 L 930 840 L 1040 735" stroke={C.green} strokeWidth={12} fill="none" opacity={same} />
          {[P.yellow, P.red, P.blue].map((color, i) => (
            <circle key={i} cx={900 + i * 60} cy={885} r={17} fill={color} opacity={on(t, f.recipe)} />
          ))}
        </g>
        <g opacity={eve}>
          <Person x={960} y={200} name="Եվա" color={C.dim} eye />
          {[
            { color: P.yellow, cue: e.yellow },
            { color: P.orange, cue: e.orange },
            { color: P.green, cue: e.green },
          ].map(({ color, cue }, i) => (
            <Can
              key={i}
              x={lerp(650 + i * 170, 790, pour)}
              y={lerp(500, 625, pour)}
              color={color}
              opacity={on(t, cue) * (1 - pour)}
              tilt={pour * 50}
            />
          ))}
          <Blob x={790} y={650} r={85} color={P.muddy} opacity={pour} t={t} />
          <Blob x={1230} y={650} r={85} color={P.brown} opacity={on(t, e.muddy)} t={t + 1} />
          <text x={1010} y={680} textAnchor="middle" fontFamily={FONT} fontSize={90} fill={C.ink} opacity={on(t, e.muddy)}>
            ≠
          </text>
          {[P.yellow, P.yellow, P.yellow, P.red, P.blue].map((color, i) => (
            <circle key={i} cx={690 + i * 50} cy={800} r={16} fill={color} opacity={on(t, e.more)} />
          ))}
          {[P.yellow, P.red, P.blue].map((color, i) => (
            <circle key={i} cx={1180 + i * 50} cy={800} r={16} fill={color} opacity={on(t, e.more)} />
          ))}
          <g opacity={on(t, e.pull)}>
            <Blob x={480} y={650} r={56} color={P.orange} t={t} stretch={1 + 0.7 * pull} />
            <path d="M 450 560 L 405 500 M 510 560 L 555 500" stroke={C.red} strokeWidth={4} strokeDasharray="7 7" />
            <Can x={390} y={450} color={P.yellow} opacity={0.3} scale={0.65} />
            <Can x={570} y={450} color={P.red} opacity={0.3} scale={0.65} />
          </g>
        </g>
      </Svg>
      <T text="բաց" y={520} size={32} color={C.dim} opacity={between(t, c.public, m.stir) * (1 - eve)} />
      <T text="ընդհանուր գաղտնի գույն" y={175} width={1000} opacity={between(t, Q.setup.shared, Q.setup.eva)} />
      <T text="դեղին" x={270} y={730} size={30} width={200} color={P.yellow} opacity={yellow * (1 - eve)} />
      <T text="կարմիր" x={410} y={730} size={30} width={200} color={P.red} opacity={on(t, s.red) * (1 - eve)} />
      <T text="կապույտ" x={1510} y={730} size={30} width={200} color={P.blue} opacity={on(t, s.blue) * (1 - eve)} />
      <T text="Եվայի խառնուրդը" x={790} y={760} width={380} size={32} opacity={on(t, e.muddy)} />
      <T text="Անիի և Արամի գույնը" x={1230} y={760} width={420} size={32} opacity={on(t, e.muddy)} />
      <T text="խառնելը՝ հեշտ" x={650} y={880} color={C.green} opacity={on(t, e.easy)} />
      <T text="բաժանելը՝ համարյա անհնար" x={1320} y={880} color={C.red} size={34} opacity={on(t, e.hard)} />
    </Backdrop>
  );
};

// A labelled dial uses true residue positions. Mini dials show ticks and a centre value to avoid tiny numerals.
const point = (n: number, modulus: number, r: number) => ({
  x: r * Math.sin((n * Math.PI * 2) / modulus),
  y: -r * Math.cos((n * Math.PI * 2) / modulus),
});
const ClockDial: React.FC<{
  x: number;
  y: number;
  modulus: number;
  value: number;
  r?: number;
  trail?: number[];
  opacity?: number;
  small?: boolean;
  pulse?: number;
  showValue?: boolean;
  twelve?: boolean;
}> = ({ x, y, modulus, value, r = 250, trail = [], opacity = 1, small = false, pulse = 0, showValue = true, twelve = false }) => {
  const hand = point(value, modulus, r * 0.75);
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r + 20} fill={C.panel} stroke={C.grey} strokeWidth={4} />
      {Array.from({ length: modulus }, (_, i) => {
        const p = point(i, modulus, r),
          q = point(i, modulus, r - (small ? 10 : 15));
        const v = twelve && i === 0 ? modulus : i;
        return (
          <g key={i}>
            <path d={`M ${q.x} ${q.y} L ${p.x} ${p.y}`} stroke={C.dim} strokeWidth={3} />
            {!small ? (
              <text x={p.x * 0.85} y={p.y * 0.85 + 11} textAnchor="middle" fontFamily={FONT} fontSize={30} fontWeight={700} fill={C.dim}>
                {v}
              </text>
            ) : null}
          </g>
        );
      })}
      {trail.slice(1).map((n, i) => {
        const a = point(trail[i], modulus, r * 0.71),
          b = point(n, modulus, r * 0.71);
        return (
          <path
            key={i}
            d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
            stroke={C.orange}
            strokeWidth={3}
            opacity={0.35 + (0.45 * (i + 1)) / trail.length}
          />
        );
      })}
      <path d={`M 0 0 L ${hand.x} ${hand.y}`} stroke={C.orange} strokeWidth={5} strokeLinecap="round" />
      <circle cx={hand.x} cy={hand.y} r={8 + 2 * Math.sin(pulse * 3)} fill={C.orange} />
      <circle r={9} fill={C.ink} />
      {showValue ? (
        <text y={small ? 52 : 90} textAnchor="middle" fontFamily={FONT} fontSize={small ? 36 : 48} fontWeight={900} fill={C.ink}>
          {twelve && value % modulus === 0 ? modulus : Math.round(value) % modulus}
        </text>
      ) : null}
      {small ? (
        <text y={-r - 32} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={C.dim}>
          {modulus}
        </text>
      ) : null}
    </g>
  );
};

// 3. Clock arithmetic: the five hour jumps wrap; multiplication leaves a criss-crossing residue trail.
const ClockPart: React.FC = () => {
  const t = useStoryT("analogy_limit"),
    a = Q.analogy,
    c = Q.clock,
    p = Q.power;
  const clock = t >= S.beat("clock").start,
    power = t >= S.beat("power").start;
  const step = Math.min(5, Math.floor(5 * ramp(t, c.five, Math.max(0.2, c.three - c.five), (x) => x)));
  const progress = ramp(t, p.multiply, Math.max(1, p.result - p.multiply), (x) => x);
  const exponent = Math.min(6, 1 + Math.floor(progress * 5));
  const residue = POWERS[exponent - 1];
  return (
    <Backdrop>
      <Svg>
        {!clock ? (
          <>
            <Can x={500} y={470} color={P.brown} scale={1.8} opacity={1 - on(t, a.numbers)} />
            <g opacity={between(t, a.numbers, a.dial)}>
              <text x={500} y={510} fontFamily={FONT} fontSize={64} fill={C.orange} textAnchor="middle">
                թվեր
              </text>
              <Arrow x1={700} x2={1320} y={460} color={C.green} opacity={on(t, a.calc)} />
              <Arrow x1={1320} x2={700} y={640} color={C.red} dashed phase={t} opacity={on(t, a.hard)} />
            </g>
            <ClockDial x={1420} y={500} modulus={12} value={0} opacity={on(t, a.dial)} pulse={t} twelve />
          </>
        ) : null}
        {clock && !power ? (
          <>
            <ClockDial
              x={650}
              y={510}
              modulus={12}
              value={t < c.ten ? 0 : 10 + step}
              trail={t >= c.five ? Array.from({ length: step + 1 }, (_, i) => (10 + i) % 12) : []}
              pulse={t}
              showValue={t >= c.ten}
              twelve
            />
            <g opacity={on(t, c.circle)}>
              <circle
                cx={650}
                cy={510}
                r={290}
                fill="none"
                stroke={C.orange}
                strokeWidth={3}
                strokeDasharray="15 18"
                strokeDashoffset={-t * 32}
              />
            </g>
            <g opacity={on(t, c.fifteen)}>
              <text x={1090} y={567} textAnchor="middle" fontFamily={FONT} fontSize={54} fontWeight={800} fill={C.ink}>
                15
              </text>
              <g opacity={on(t, c.twelve)}>
                {["=", "12", "+", "3"].map((value, i) => (
                  <text
                    key={i}
                    x={1190 + i * 110}
                    y={567}
                    textAnchor="middle"
                    fontFamily={FONT}
                    fontSize={54}
                    fontWeight={800}
                    fill={C.ink}
                  >
                    {value}
                  </text>
                ))}
                <circle cx={1520} cy={550} r={43} fill="none" stroke={C.orange} strokeWidth={5} />
              </g>
            </g>
            <Arrow x1={1200} x2={1640} y={680} opacity={on(t, c.prime)} />
          </>
        ) : null}
        {power ? (
          <>
            <ClockDial
              x={650}
              y={510}
              modulus={23}
              value={t < p.five ? 0 : residue}
              trail={t >= p.multiply ? POWERS.slice(0, exponent) : []}
              pulse={t}
              opacity={on(t, p.dial)}
              showValue={t >= p.five}
            />
            {POWERS.map((value, i) => (
            <g key={i} opacity={on(t, p.multiply + ((p.result - p.multiply) * i) / 5, 0.25)}>
                <circle
                  cx={1080 + (i % 3) * 220}
                  cy={420 + Math.floor(i / 3) * 160}
                  r={64}
                  fill={C.panel}
                  stroke={C.orange}
                  strokeWidth={3}
                />
                <text
                  x={1080 + (i % 3) * 220}
                  y={437 + Math.floor(i / 3) * 160}
                  textAnchor="middle"
                  fontFamily={FONT}
                  fontSize={48}
                  fontWeight={800}
                  fill={C.ink}
                >
                  {value}
                </text>
              </g>
            ))}
            <Arrow x1={1070} x2={1630} y={730} color={C.green} opacity={on(t, p.easy)} />
            <Arrow x1={1630} x2={1070} y={850} color={C.red} dashed phase={t} opacity={on(t, p.guess)} />
            <g opacity={on(t, p.jumps)}>
              <circle
                cx={650 + point(residue, 23, 180).x}
                cy={510 + point(residue, 23, 180).y}
                r={18 + 4 * Math.sin(t * 5)}
                fill="none"
                stroke={C.red}
                strokeWidth={4}
              />
            </g>
          </>
        ) : null}
      </Svg>
      {!clock ? (
        <>
          <T text="համեմատություն" x={500} y={640} opacity={between(t, a.tag, a.dial)} color={C.dim} />
          <T text="հեշտ" x={1010} y={400} color={C.green} opacity={between(t, a.easy, a.dial)} />
          <T text="շատ դժվար" x={1010} y={700} color={C.red} opacity={between(t, a.hard, a.dial)} />
        </>
      ) : null}
      {clock && !power ? (
        <>
          <T
            text={
              <>
                10{t >= c.five ? " + 5" : ""}
                {t >= c.three ? " → 3" : ""}
              </>
            }
            x={1300}
            y={340}
            size={66}
            opacity={on(t, c.ten)}
          />
          <T text="մնացորդը" x={1520} y={625} size={32} color={C.orange} opacity={on(t, c.remainder)} />
          <T text="մեծ պարզ թիվ" y={800} color={C.orange} opacity={on(t, c.prime)} />
          <PrimeStrip t={t} cue={c.prime} y={850} />
        </>
      ) : null}
      {power ? (
        <>
          <T
            text={
              <>
                5<sup style={{ fontSize: 40 }}>{t >= p.guess ? "?" : exponent}</sup> → {residue}
              </>
            }
            x={1330}
            y={220}
            size={70}
            opacity={on(t, p.exponent)}
          />
          <T text="հեշտ" x={1350} y={675} color={C.green} opacity={on(t, p.easy)} />
          <T text="քանի անգամ" x={1350} y={900} color={C.red} opacity={on(t, p.guess)} />
        </>
      ) : null}
    </Backdrop>
  );
};

const MathLine: React.FC<{
  base: number;
  exponent: number;
  result: number;
  x: number;
  y: number;
  opacity: number;
  resultOn: boolean;
  color: string;
}> = ({ base, exponent, result, x, y, opacity, resultOn, color }) => (
  <Card
    x={x}
    y={y}
    w={470}
    on={opacity}
    color={color}
    size={42}
    text={
      <>
        <span>
          {base}
          <sup style={{ fontSize: 30 }}>{exponent}</sup> →{" "}
        </span>
        <span style={{ color: C.orange }}>{resultOn ? result : "…"}</span>
      </>
    }
  />
);
// A mini dial walks each multiplication on its true residue. Results remain hidden until spoken.
const CalculationDial: React.FC<{ x: number; y: number; t: number; start: number; end: number; base: number; exponent: number }> = ({
  x,
  y,
  t,
  start,
  end,
  base,
  exponent,
}) => {
  const i = Math.min(exponent, Math.floor(exponent * ramp(t, start, Math.max(0.1, end - start), (n) => n)));
  const trail = Array.from({ length: i + 1 }, (_, j) => powMod(base, j));
  return (
    <ClockDial
      x={x}
      y={y}
      r={102}
      small
      modulus={23}
      value={powMod(base, i)}
      trail={trail}
      opacity={on(t, start)}
      pulse={t}
      showValue={t >= end}
    />
  );
};

// 4. Real exchange: public / private / sent / shared values occupy exactly the paint positions.
const ExchangePart: React.FC = () => {
  const t = useStoryT("toy"),
    q = Q.toy,
    b = Q.back;
  const backwards = t >= S.beat("backwards").start;
  const send = ramp(t, q.send, Math.max(0.3, q.aniFinal - q.send - 0.2), easeInOut);
  const brute = Math.min(6, Math.floor(6 * ramp(t, b.try, Math.max(0.5, b.big - b.try - 0.5), (x) => x)));
  return (
    <Backdrop>
      <Svg>
        <Benches />
        <Person x={340} y={250} name="Անի" color={P.red} opacity={backwards ? 0.3 : 1} />
        <Person x={1580} y={250} name="Արամ" color={P.blue} opacity={backwards ? 0.3 : 1} />
        <Person x={960} y={205} name="Եվա" color={C.dim} eye opacity={backwards ? on(t, b.eva) : 1} />
        {!backwards ? (
          <>
            <path d="M 500 580 H 1420" stroke={C.grey} strokeWidth={3} strokeDasharray="12 10" />
            <Lock x={410} y={675} color={P.red} opacity={on(t, q.six)} />
            <Lock x={1510} y={675} color={P.blue} opacity={on(t, q.fifteen)} />
            <CalculationDial
              x={340}
              y={580}
              t={t}
              start={t >= q.aniFinal ? q.aniFinal : q.aniCalc}
              end={t >= q.aniFinal ? q.two : q.eight}
              base={t >= q.aniFinal ? GB : 5}
              exponent={A}
            />
            <CalculationDial
              x={1580}
              y={580}
              t={t}
              start={t >= q.aramFinal ? q.aramFinal : q.aramCalc}
              end={t >= q.aramFinal ? q.two : q.nineteen}
              base={t >= q.aramFinal ? GA : 5}
              exponent={B}
            />
            <g opacity={between(t, q.send, q.aniFinal)}>
              <circle cx={lerp(470, 1380, send)} cy={510 - 65 * Math.sin(send * Math.PI)} r={46} fill={P.orange} />
              <text
                x={lerp(470, 1380, send)}
                y={526 - 65 * Math.sin(send * Math.PI)}
                textAnchor="middle"
                fontFamily={FONT}
                fontSize={42}
                fill={C.bg}
                fontWeight={900}
              >
                {GA}
              </text>
            </g>
            <g opacity={between(t, q.send, q.aramFinal)}>
              <circle cx={lerp(1450, 540, send)} cy={650 + 55 * Math.sin(send * Math.PI)} r={46} fill={P.green} />
              <text
                x={lerp(1450, 540, send)}
                y={666 + 55 * Math.sin(send * Math.PI)}
                textAnchor="middle"
                fontFamily={FONT}
                fontSize={42}
                fill={C.bg}
                fontWeight={900}
              >
                {GB}
              </text>
            </g>
            <g opacity={on(t, q.two)}>
              <Blob x={340} y={580} r={60} color={P.brown} t={t} />
              <Blob x={1580} y={580} r={60} color={P.brown} t={t + 1} />
              <KeyGlyph x={960} y={760} />
              <path d="M 920 630 L 950 660 L 1010 590" stroke={C.green} strokeWidth={10} fill="none" />
            </g>
          </>
        ) : (
          <>
            <ClockDial
              x={650}
              y={600}
              r={190}
              modulus={23}
              value={brute ? POWERS[brute - 1] : 0}
              trail={POWERS.slice(0, brute)}
              pulse={t}
              opacity={1 - on(t, b.big)}
            />
            <g opacity={on(t, b.big)}>
              <circle cx={960} cy={590} r={180 + on(t, b.big, 2) * 70} stroke={C.grey} strokeWidth={3} fill={C.panel} />
              <path d="M 910 520 H 1010 M 890 560 H 1030 M 910 600 H 1010" stroke={C.orange} strokeWidth={7} />
              <KeyGlyph x={960} y={700} />
            </g>
            <Arrow x1={1150} x2={1670} y={560} color={C.green} opacity={on(t, b.big)} />
            <Arrow x1={1670} x2={1150} y={730} color={C.red} dashed phase={t} opacity={on(t, b.chosen)} />
          </>
        )}
      </Svg>
      {!backwards ? (
        <>
          <T
            text={
              <>
                {t >= q.five ? 5 : ""}
                {t >= q.modulus ? " և 23" : ""}
              </>
            }
            y={120}
            color={P.yellow}
            size={56}
            opacity={on(t, q.five)}
          />
          <T text={A} x={410} y={680} color={P.red} width={120} size={40} opacity={on(t, q.six)} />
          <T text={B} x={1510} y={680} color={P.blue} width={120} size={40} opacity={on(t, q.fifteen)} />
          <MathLine
            base={5}
            exponent={A}
            result={GA}
            x={115}
            y={810}
            opacity={on(t, q.aniCalc) * (1 - on(t, q.aniFinal))}
            resultOn={t >= q.eight}
            color={P.red}
          />
          <MathLine
            base={5}
            exponent={B}
            result={GB}
            x={1335}
            y={810}
            opacity={on(t, q.aramCalc) * (1 - on(t, q.aramFinal))}
            resultOn={t >= q.nineteen}
            color={P.blue}
          />
          <MathLine
            base={GB}
            exponent={A}
            result={SHARED}
            x={115}
            y={810}
            opacity={on(t, q.aniFinal)}
            resultOn={t >= q.two}
            color={P.red}
          />
          <MathLine
            base={GA}
            exponent={B}
            result={powMod(GA, B)}
            x={1335}
            y={810}
            opacity={on(t, q.aramFinal)}
            resultOn={t >= q.two}
            color={P.blue}
          />
          <T text="մնացորդը" y={880} color={C.dim} size={30} opacity={on(t, q.eight)} />
          {[340, 1580].map((x) => (
            <T key={x} text={SHARED} x={x} y={580} width={160} size={64} opacity={on(t, q.two)} />
          ))}
        </>
      ) : (
        <>
          <T
            text={
              <>
                {t >= b.five ? "5" : ""}
                {t >= b.modulus ? ", 23" : ""}
                {t >= b.eight ? ", 8" : ""}
                {t >= b.nineteen ? ", 19" : ""}
              </>
            }
            y={120}
            color={P.yellow}
            size={50}
            opacity={on(t, b.five)}
          />
          <T
            text={
              <>
                5<sup style={{ fontSize: 36 }}>{t >= b.try && brute === 6 ? A : "?"}</sup> → {GA}
              </>
            }
            x={1250}
            y={470}
            size={64}
            opacity={between(t, b.question, b.big)}
          />
          <T
            text={
              <>
                {t >= b.six ? A : "?"} → {SHARED}
              </>
            }
            x={1250}
            y={650}
            size={64}
            opacity={between(t, b.target, b.question)}
          />
          <T text={brute === 6 ? "6 ✓" : "…"} x={1250} y={650} size={64} color={C.green} opacity={between(t, b.try, b.big)} />
          <PrimeStrip t={t} cue={b.big} y={830} />
          <T text="հեշտ" x={1410} y={505} color={C.green} opacity={on(t, b.big)} />
          <T text="ճիշտ ընտրված թվերի համար" y={185} color={C.dim} size={32} width={1300} opacity={on(t, b.chosen)} />
          <T text="սովորական համակարգիչներով" y={885} color={C.dim} size={32} width={1300} opacity={on(t, b.classical)} />
          <T text="գործնականում անհնար" x={1410} y={790} color={C.red} size={34} opacity={on(t, b.hard)} />
          <T text="նկարազարդում" x={960} y={765} size={30} color={C.dim} opacity={on(t, b.big)} />
        </>
      )}
    </Backdrop>
  );
};

// 5a. History: the 1973 card is Cocks's separate result, not an incorrectly dated exchange.
const History: React.FC<{ t: number }> = ({ t }) => {
  const q = Q.history,
    lift = on(t, q.publish, 1.2);
  return (
    <>
      <Source text="Ellis 1970, Cocks 1973, Williamson 1976 (GCHQ); հրապարակվել է 1997-ին" opacity={on(t, q.folder)} />
      <Svg>
        <g transform={`translate(0 ${Math.sin(t * 0.8) * 5})`}>
          <path d="M 280 350 H 750 L 810 400 H 1640 V 825 H 280 Z" fill={C.panel} stroke={C.khaki} strokeWidth={6} />
          {[
            { x: 540, year: 1970, name: "Ellis", cue: q.idea },
            { x: 960, year: 1973, name: "Cocks", cue: q.exchange },
            { x: 1380, year: 1976, name: "Williamson", cue: q.exchange },
          ].map(({ x, year, name, cue }, i) => (
            <g key={year} opacity={on(t, cue)} transform={`translate(${x} ${590 - lift * (100 + i * 20)})`}>
              <rect x={-175} y={-135} width={350} height={270} rx={15} fill={C.bg2} stroke={C.dim} strokeWidth={3} />
              <text y={-48} textAnchor="middle" fontFamily={FONT} fontSize={56} fontWeight={900} fill={C.orange}>
                {year}
              </text>
              <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={C.ink}>
                {name}
              </text>
              {i === 2 ? <Arrow x1={-80} x2={80} y={75} /> : <path d="M -55 65 H 55 M -55 85 H 25" stroke={C.dim} strokeWidth={5} />}
              {i === 0 ? (
                <path
                  d="M -100 -120 L -60 -85 L -85 -55 L -125 -90 Z M -105 -95 L -135 -40 L -110 -45 L -100 -22 L -75 -78"
                  fill={C.bg}
                  stroke={C.dim}
                  strokeWidth={2}
                  opacity={on(t, q.death)}
                />
              ) : null}
            </g>
          ))}
          <g opacity={between(t, q.secret, q.publish)} transform={`translate(960 ${735 - 20 * on(t, q.closed)}) rotate(-7)`}>
            <rect x={-240} y={-47} width={480} height={94} rx={8} fill={C.bg2} stroke={C.red} strokeWidth={7} />
            <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={58} fontWeight={900} fill={C.red}>
              ԳԱՂՏՆԻ
            </text>
          </g>
        </g>
        <g opacity={on(t, q.publish)}>
          <rect x={780} y={725} width={360} height={140} rx={18} fill={C.ink} />
          <path d="M 780 755 H 1140" stroke={C.red} strokeWidth={12} />
          <text x={960} y={825} textAnchor="middle" fontFamily={FONT} fontSize={64} fontWeight={900} fill={C.bg}>
            1997
          </text>
        </g>
      </Svg>
      <T text="Ջեյմս Էլիսը" x={540} y={255} opacity={on(t, q.ellis)} />
      <T text="մեկ ամիս առաջ" x={540} y={870} color={C.dim} size={32} opacity={on(t, q.month)} />
    </>
  );
};

// 5b. Eva substitutes the cans, making TWO different local secrets, one with each participant.
const MiddleAttack: React.FC<{ t: number }> = ({ t }) => {
  const q = Q.mitm,
    down = on(t, q.middle, 1),
    reveal = on(t, q.reveal);
  const swapL = on(t, q.fakeAram, 1),
    swapR = on(t, q.fakeAni, 1);
  // Eva contributes her own private pigment to BOTH replacements. Relaying the original orange/green would
  // leave Ani and Aram with their original shared secret, which Eva still could not compute.
  const replacement = blend(P.yellow, C.khaki, 0.6);
  const leftSecret = blend(P.orange, C.khaki, 0.45), rightSecret = blend(P.green, C.khaki, 0.45);
  return (
    <>
      <Svg>
        <Benches />
        <Person x={340} y={315} name="Անի" color={P.red} />
        <Person x={1580} y={315} name="Արամ" color={P.blue} />
        <Person x={960} y={lerp(205, 430, down)} name="Եվա" color={C.dim} eye opacity={on(t, q.eva)} />
        <path d="M 500 620 H 1420" stroke={C.grey} strokeWidth={4} strokeDasharray="12 9" />
        <Can x={lerp(540, 840, swapL)} y={620 - 70 * Math.sin(swapL * Math.PI)} color={P.orange} />
        <Can x={lerp(1380, 1080, swapR)} y={620 + 70 * Math.sin(swapR * Math.PI)} color={P.green} />
        <Can x={lerp(850, 530, swapL)} y={690} color={replacement} opacity={swapL} />
        <Can x={lerp(1070, 1390, swapR)} y={690} color={replacement} opacity={swapR} />
        {[
          { x: 340, color: leftSecret },
          { x: 820, color: leftSecret },
          { x: 1100, color: rightSecret },
          { x: 1580, color: rightSecret },
        ].map(({ x, color }) => (
          <g key={x} opacity={on(t, q.checks)}>
            <Blob x={x} y={800} r={43} color={color} t={t} />
            <KeyGlyph x={x} y={875} color={color} scale={0.65} />
          </g>
        ))}
        <path d="M 930 745 L 990 855 M 990 745 L 930 855" stroke={C.red} strokeWidth={8} opacity={reveal} />
        <Arrow x1={440} x2={840} y={820} color={leftSecret} opacity={reveal} />
        <Arrow x1={1480} x2={1080} y={820} color={rightSecret} opacity={reveal} />
      </Svg>
      <T text="«Արամ»" x={790} y={490} width={260} color={P.blue} opacity={on(t, q.fakeAram)} />
      <T text="«Անի»" x={1130} y={490} width={260} color={P.red} opacity={on(t, q.fakeAni)} />
      {[340, 1580].map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 30, top: 700, opacity: on(t, q.checks) * (1 - 0.7 * reveal) }}>
          <CheckMark size={60} color={C.green} />
        </div>
      ))}
    </>
  );
};

const Certificates: React.FC<{ t: number }> = ({ t }) => {
  const q = Q.cert,
    check = on(t, q.check),
    seal = on(t, q.authority);
  return (
    <>
      <Svg>
        <PhoneSite t={t} />
        <rect
          x={1435}
          y={335}
          width={300}
          height={330}
          rx={30}
          stroke={C.orange}
          strokeWidth={3}
          fill="none"
          opacity={on(t, q.site) * 0.5}
        />
        <Messages t={t} opacity={0.35} />
        <g opacity={on(t, q.paper)}>
          <rect x={1230} y={470} width={280} height={300} rx={18} fill={C.ink} />
          <path d="M 1270 520 H 1460 M 1270 560 H 1440 M 1270 600 H 1410" stroke={C.grey} strokeWidth={7} />
          <path
            d="M 1275 680 Q 1300 630 1325 675 T 1390 670"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - on(t, q.signature, 1)}
            stroke={C.bg}
            strokeWidth={5}
            fill="none"
          />
          <g opacity={seal}>
            <circle cx={1460} cy={720} r={44} fill={C.orange} />
            <path d="M 1438 720 L 1455 737 L 1485 700" stroke={C.bg} strokeWidth={7} fill="none" />
          </g>
        </g>
        <g opacity={seal}>
          <circle cx={960} cy={260} r={75} fill={C.panel} stroke={C.orange} strokeWidth={5} />
          <path
            d="M 920 250 L 960 220 L 1000 250 M 930 260 V 295 M 960 260 V 295 M 990 260 V 295 M 915 300 H 1005"
            stroke={C.orange}
            strokeWidth={5}
            fill="none"
          />
          <path
            d="M 1015 315 Q 1260 290 1450 470"
            stroke={C.orange}
            strokeWidth={4}
            fill="none"
            strokeDasharray="12 9"
            strokeDashoffset={-t * 24}
          />
        </g>
        <g opacity={on(t, q.identity)}>
          <rect x={780} y={610} width={270} height={180} rx={15} fill={C.panel} stroke={C.dim} strokeWidth={3} />
          <Person x={835} y={650} name="" color={C.dim} />
          <path d="M 895 650 H 1015 M 895 690 H 985" stroke={C.grey} strokeWidth={5} />
        </g>
        <path
          d="M 710 575 Q 560 560 440 530"
          fill="none"
          stroke={C.orange}
          strokeWidth={4}
          strokeDasharray="10 8"
          strokeDashoffset={-t * 30}
          opacity={on(t, q.browser)}
        />
        <g opacity={check}>
          <path d="M 820 640 L 1000 770 M 1000 640 L 820 770" stroke={C.red} strokeWidth={10} />
          <path d="M 1560 720 L 1600 760 L 1680 675" stroke={C.green} strokeWidth={10} fill="none" />
          <rect x={247} y={380 + (Math.sin(t * 2) + 1) * 110} width={166} height={5} fill={C.orange} />
        </g>
      </Svg>
      <T text="ում հետ ես խոսում" y={140} opacity={on(t, q.identity)} />
      <T text="վկայականներ" x={1370} y={825} width={450} opacity={on(t, q.paper)} />
      <T text="վստահելի կազմակերպությունները" y={390} size={32} width={900} opacity={seal} />
      <T text="բրաուզերը" x={330} y={280} width={400} opacity={on(t, q.browser)} />
    </>
  );
};

const Quantum: React.FC<{ t: number }> = ({ t }) => {
  const q = Q.quantum,
    reverse = on(t, q.reverse),
    fresh = on(t, q.newLock),
    click = on(t, q.together, 0.7);
  return (
    <>
      <Source text="Shor, 1994; NIST FIPS 203 (ML-KEM), 2024" opacity={on(t, q.chip)} />
      <Svg>
        <Messages t={t} x1={300} x2={1620} y={700} opacity={0.4 + 0.6 * on(t, q.browsers)} />
        <g opacity={on(t, q.chip)}>
          <rect x={850} y={230} width={220} height={180} rx={18} fill={C.panel} stroke={C.blue} strokeWidth={5} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} stroke={C.blue} strokeWidth={5}>
              <path d={`M ${870 + i * 36} 205 V 230 M ${870 + i * 36} 410 V 435`} />
            </g>
          ))}
          <ellipse cx={960} cy={320} rx={70} ry={35} stroke={C.blue} strokeWidth={4} fill="none" transform={`rotate(${t * 30} 960 320)`} />
          <ellipse cx={960} cy={320} rx={35} ry={70} stroke={C.orange} strokeWidth={4} fill="none" />
          <circle cx={960} cy={320} r={10} fill={C.ink} />
        </g>
        <Arrow x1={1580} x2={340} y={530} color={reverse ? C.blue : C.red} dashed={!reverse} phase={t} />
        <Lock x={820} y={690} />
        <circle cx={1320} cy={615} r={20} fill={C.green} opacity={on(t, q.standard) * (1 - fresh)} />
        <Lock x={lerp(1300, 1080, click)} y={690} color={C.green} grid opacity={fresh} />
        <path d="M 880 700 H 1020" stroke={C.orange} strokeWidth={9} opacity={click} />
        <g opacity={on(t, q.different)}>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} stroke={C.green} strokeWidth={2} opacity={0.4}>
              <path d={`M ${1170 + i * 35} 605 V 810 M 1160 ${610 + i * 32} H 1400`} />
            </g>
          ))}
        </g>
        {[330, 1590].map((x) => (
          <g key={x} opacity={on(t, q.browsers)}>
            <rect x={x - 120} y={610} width={240} height={180} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={4} />
            <path d={`M ${x - 120} 655 H ${x + 120}`} stroke={C.grey} strokeWidth={4} />
          </g>
        ))}
      </Svg>
      <T text="Եթե երբևէ" y={160} color={C.blue} opacity={on(t, q.condition)} />
      <T text="հին" x={820} y={840} width={200} opacity={on(t, q.old)} />
      <T text="նոր" x={1080} y={840} width={200} color={C.green} opacity={on(t, q.fresh)} />
      <T text="միասին" y={900} opacity={on(t, q.together)} />
    </>
  );
};

const LimitsPart: React.FC = () => {
  const t = useStoryT("history");
  return (
    <Backdrop>
      {t < S.beat("mitm").start ? (
        <History t={t} />
      ) : t < S.beat("certificates").start ? (
        <MiddleAttack t={t} />
      ) : t < S.beat("quantum").start ? (
        <Certificates t={t} />
      ) : (
        <Quantum t={t} />
      )}
    </Backdrop>
  );
};

// 6. The closing reconstructs the hook. No oscillation survives the final spoken word.
const ClosePart: React.FC = () => {
  const t = Math.min(useStoryT("takeaway"), S.beat("takeaway").end + 0.5),
    q = Q.close;
  return (
    <Backdrop>
      <Svg>
        <PhoneSite t={S.beat("takeaway").end} keys={on(t, q.secret)} />
        <path d="M 480 520 H 1400" stroke={C.grey} strokeWidth={4} strokeDasharray="12 10" />
        <Person x={960} y={205} name="Եվա" color={C.dim} eye />
        <Can x={550} y={620} color={P.brown} scale={1.5} />
        <Can x={1370} y={620} color={P.brown} scale={1.5} />
        <Arrow x1={650} x2={1270} y={590} color={C.green} opacity={on(t, q.easy)} />
        <Arrow x1={1270} x2={650} y={710} color={C.red} dashed opacity={on(t, q.hard)} />
      </Svg>
      <T text="բաց զրույցով" y={160} color={C.orange} opacity={on(t, q.open)} />
      <T
        text={
          <>
            {t >= q.mix ? "Խառնելը՝" : ""}
            {t >= q.easy ? " հեշտ," : ""}
          </>
        }
        y={805}
        size={48}
        width={1550}
        opacity={on(t, q.mix)}
      />
      <T
        text={
          <>
            {t >= q.separate ? "բաժանելը՝" : ""}
            {t >= q.hard ? " գործնականում" : ""}
            {t >= q.impossible ? " անհնար" : ""}
          </>
        }
        y={880}
        size={48}
        width={1700}
        color={C.orange}
        opacity={on(t, q.separate)}
      />
    </Backdrop>
  );
};

// The landscape caption profile is the same as ZkLong: 1500 px centred, 46 px / weight 650.
const Captions16: React.FC = () => {
  const t = useT(),
    pages = S.pages;
  const i = pages.findIndex(
    (p, k) => t >= p.start - 0.05 && t < (pages[k + 1] ? Math.min(pages[k + 1].start - 0.05, p.end + 0.5) : S.duration + TAIL_S),
  );
  if (i < 0) return null;
  const page = pages[i];
  return (
    <div style={{ position: "absolute", left: 210, width: 1500, bottom: 34, textAlign: "center", opacity: on(t, page.start - 0.05, 0.13) }}>
      {page.words.map((w, k) => (
        <span
          key={k}
          style={{
            display: "inline-block",
            margin: "0 9px",
            fontFamily: FONT,
            fontSize: page.size,
            fontWeight: 650,
            lineHeight: 1.2,
            color: t >= w.start && t < w.end ? C.orange : C.ink,
            textShadow: `0 2px 4px ${C.bg}, 0 4px 20px ${C.bg}`,
          }}
        >
          {w.w}
        </span>
      ))}
    </div>
  );
};

const GROUPS = [
  { first: "hook", last: "internet", Scene: HookProblem },
  { first: "name", last: "eve", Scene: PaintPart },
  { first: "analogy_limit", last: "power", Scene: ClockPart },
  { first: "toy", last: "backwards", Scene: ExchangePart },
  { first: "history", last: "quantum", Scene: LimitsPart },
  { first: "takeaway", last: "takeaway", Scene: ClosePart },
];

export const CryptoLong: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {GROUPS.map(({ first, last, Scene }) => {
      const from = Math.round(S.beat(first).start * CRYPTO_LONG_FPS);
      // Ceil only the final slot, so the very last output frame still belongs to the closing scene.
      const end = last === "takeaway" ? CRYPTO_LONG_FRAMES : Math.round(S.slotEnd(last, TAIL_S) * CRYPTO_LONG_FPS);
      return (
        <Sequence key={first} name={`${first}+${last}`} from={from} durationInFrames={end - from}>
          <Scene />
        </Sequence>
      );
    })}
    <Captions16 />
    <Audio src={staticFile(`crypto_long/${S.audio}`)} />
  </AbsoluteFill>
);
