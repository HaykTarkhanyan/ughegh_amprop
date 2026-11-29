// Stationary, usable perceptual test; the live dot is NEVER hidden by code.
// Main test and line test deliberately replace changing captions with fixed instructions.
// The 7 s / 3 s action holds belong to the timeline. Phone-size QA remains PLAN S4.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/blind_spot.json";
import { C, FONT, easeInOut, ramp } from "../theme";
import { Backdrop, EyeIcon, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "blind_spot", "portrait");
export const BLIND_SPOT_FPS = 30;
const TAIL_S = 1.2;
export const BLIND_SPOT_FRAMES = Math.ceil((S.duration + TAIL_S) * BLIND_SPOT_FPS);

// Eager lookup: every cue is checked when the real timeline is imported.
const Q = {
  hook: S.at("hook", "Աչքիդ"),
  left: S.at("local_setup", "Ձախում"),
  right: S.at("local_setup", "աջում՝"),
  phone: S.at("local_setup", "Հեռախոսը"),
  level: S.at("local_setup", "բարձրությամբ՝"),
  close: S.at("showcase", "Փակի՛ր"),
  anatomy: S.at("anatomy", "Յուրաքանչյուր"),
  blind: S.at("anatomy", "կույր"),
  retina: S.at("anatomy", "Ցանցաթաղանթի"),
  nerve: S.at("anatomy", "տեսողական"),
  cells: S.at("anatomy", "բջիջներ"),
  ray: S.at("anatomy", "կետի"),
  two: S.at("filling", "2"),
  other: S.at("filling", "մյուս", 0),
  closed: S.at("filling", "Բայց"),
  brain: S.at("filling", "Ուղեղը"),
  fill: S.at("filling", "լրացնել"),
  one: S.at("filling", "1"),
  line: S.at("line_test", "Հիմա"),
  doubt: S.at("doubt", "Մի՞թե"),
  no: S.at("doubt", "Ոչ։"),
  detail: S.at("doubt", "մանրամասները"),
  whole: S.at("doubt", "ամբողջական"),
  input: S.at("doubt", "ազդանշանի։"),
  closeText: S.at("takeaway", "Տեսածդ"),
  closeAccent: S.at("takeaway", "ուղեղիդ"),
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);
const Cross: React.FC<{ x: number; y: number; color?: string; size?: number }> = ({ x, y, color = C.bg, size = 22 }) => (
  <path d={`M ${x - size} ${y} H ${x + size} M ${x} ${y - size} V ${y + size}`} fill="none" stroke={color} strokeWidth={7} />
);
const Source: React.FC<{ text: string }> = ({ text }) => <Label text={text} x={520} y={135} width={900} size={30} color={C.dim} />;

// 750 px between centres, 69.44% of the full phone-frame width. No universal viewing distance is displayed.
// This component takes NO time or opacity props: neither symbol can be faded, pulsed, moved or erased.
const TestField: React.FC<{ line?: boolean }> = ({ line = false }) => (
  <Svg>
    <rect x={70} y={390} width={920} height={280} rx={12} fill={C.ink} />
    {line ? <line x1={100} y1={530} x2={960} y2={530} stroke={C.bg} strokeWidth={5} /> : null}
    <circle cx={150} cy={530} r={17} fill={C.bg} />
    <Cross x={900} y={530} />
  </Svg>
);

const PhoneSetup: React.FC<{ on: number; level: number }> = ({ on, level }) => (
  <Svg>
    <g opacity={on}>
      <path d="M 245 920 Q 280 875 315 920 Q 280 965 245 920 Z" fill="none" stroke={C.ink} strokeWidth={5} />
      <circle cx={280} cy={920} r={12} fill={C.ink} />
      <rect x={725} y={855} width={75} height={130} rx={12} fill={C.panel} stroke={C.ink} strokeWidth={5} />
      <line x1={755} y1={968} x2={770} y2={968} stroke={C.dim} strokeWidth={4} />
      <line x1={330} y1={920} x2={700} y2={920} stroke={C.blue} strokeWidth={3} strokeDasharray="9 8" opacity={level} />
    </g>
  </Svg>
);

const TestScene: React.FC<{ t: number; mode: "first" | "line" | "end" }> = ({ t, mode }) => {
  const main = mode === "first";
  const instruction = main && t >= Q.close;
  return (
    <>
      <Source text={main && t < S.beat("local_setup").start ? "Meermeier et al., 2023 · փորձը՝ Exploratorium" : "Փորձը՝ Exploratorium"} />
      <TestField line={mode === "line"} />
      {main ? <>
        {t < S.beat("local_setup").start ? <Title text="Աչքիդ մի հատվածը լույս չի զգում" on={ramp(t, Q.hook, 0.35)} y={240} size={44} /> : null}
        <Tag text="կետն է" x={150} y={720} width={160} size={32} opacity={t >= Q.left ? 1 : 0} />
        <Tag text="խաչը" x={900} y={720} width={160} size={32} opacity={t >= Q.right ? 1 : 0} />
        {instruction ? <Title text="Աջ աչքը՝ փակ · ձախով՝ խաչին" on={1} y={260} size={38} /> : null}
        <PhoneSetup on={t >= Q.phone ? 1 : 0} level={t >= Q.level ? 1 : 0} />
      </> : null}
      {mode === "line" ? <>
        <Title text="Աջ աչքը՝ փակ · ձախով՝ խաչին" on={1} y={260} size={38} />
        <Title text="Կետը կորավ, գիծը շարունակվո՞ւմ է" on={1} y={790} size={40} />
      </> : null}
      {mode === "end" ? <Title text={<>Տեսածդ նաև <span style={{ color: t >= Q.closeAccent ? C.orange : C.ink }}>ուղեղիդ լրացրածն է</span></>} on={ramp(t, Q.closeText, 0.35)} y={790} size={48} /> : null}
    </>
  );
};

const Anatomy: React.FC<{ t: number }> = ({ t }) => {
  const ret = ramp(t, Q.retina, 0.5);
  const nerve = ramp(t, Q.nerve, 0.5);
  const cells = ramp(t, Q.cells, 0.5);
  const ray = ramp(t, Q.ray, 1.2, easeInOut);
  return (
    <>
      <Source text="Meermeier et al., 2023 · սխեմա" />
      <Title text="Կույր բիծ" on={ramp(t, Q.blind, 0.4)} y={240} size={52} />
      <Svg>
        {/* Continuous outer globe. The optic disc is a patch in the receiving surface, not a hole. */}
        <ellipse cx={540} cy={650} rx={250} ry={195} fill={C.panel} stroke={C.ink} strokeWidth={5} />
        <ellipse cx={340} cy={650} rx={25} ry={80} fill={C.bg2} stroke={C.blue} strokeWidth={4} />
        <path d="M 766 714 Q 817 730 891 805 L 874 833 Q 815 778 746 743" fill={C.grey} stroke={C.dim} strokeWidth={3} />
        <path d="M 660 496 Q 790 525 780 650 Q 778 685 766 714 M 746 743 Q 725 791 660 807" fill="none" stroke={C.orange} strokeWidth={8} opacity={ret} />
        {Array.from({ length: 23 }, (_, i) => {
          const a = (-60 + i * 5) * Math.PI / 180;
          if (i >= 15 && i <= 18) return null; // receptor-free optic-disc patch, away from central fixation
          return <line key={i} x1={540 + 226 * Math.cos(a)} y1={650 + 174 * Math.sin(a)} x2={540 + 238 * Math.cos(a)} y2={650 + 184 * Math.sin(a)} stroke={C.orange} strokeWidth={5} opacity={ret} />;
        })}
        <ellipse cx={760} cy={728} rx={18} ry={22} fill={C.red} opacity={ramp(t, Q.blind, 0.5)} />
        <path d="M 760 728 Q 803 759 885 819" fill="none" stroke={C.orange} strokeWidth={7} opacity={nerve} />
        {/* Cross-fixation ray and its retinal endpoint remain distinct from the dot ray. */}
        <path d="M 110 650 H 780" fill="none" stroke={C.blue} strokeWidth={3} strokeDasharray="9 7" opacity={ret} />
        <Cross x={110} y={650} color={C.blue} size={15} />
        <circle cx={780} cy={650} r={9} fill={C.blue} />
        <circle cx={110} cy={525} r={12} fill={C.orange} opacity={ray} />
        <path d="M 110 525 L 340 650 L 760 728" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ray} fill="none" stroke={C.orange} strokeWidth={5} opacity={ray} />
        <path d="M 755 750 L 700 865 H 460" fill="none" stroke={C.red} strokeWidth={3} opacity={cells} />
      </Svg>
      <Tag text="տեսողական նյարդի թելերը" x={580} y={950} width={760} size={34} color={C.orange} opacity={nerve} />
      <Tag text="լույսն ընկալող բջիջներ չկան" x={450} y={885} width={650} size={32} color={C.red} opacity={cells} />
      <Tag text="կետի պատկերը" x={260} y={440} width={350} size={32} color={C.orange} opacity={ray} />
    </>
  );
};

const Filling: React.FC<{ t: number }> = ({ t }) => {
  const two = ramp(t, Q.two, 0.35);
  const other = ramp(t, Q.other, 0.5);
  const closed = t >= Q.closed;
  const brain = ramp(t, Q.brain, 0.5);
  const fill = ramp(t, Q.fill, 1.2, easeInOut);
  // Moving signal dashes are confined to the conceptual diagram; never to the live test.
  const signal = Math.max(0, Math.min(t, S.beat("filling").end) - Q.other) * 35;
  return (
    <>
      <Source text="Magnussen et al., 2007 · He & Davis, 2001 · սխեմա" />
      <Svg>
        <g opacity={two}>
          <rect x={110} y={320} width={820} height={300} rx={24} fill={C.panel} />
          <line x1={440} y1={470} x2={800} y2={470} stroke={C.blue} strokeWidth={4} strokeDasharray="12 12" strokeDashoffset={-signal} opacity={other * (closed ? 0.2 : 1)} />
          <rect x={590} y={447} width={55} height={46} fill={C.bg} />
          <path d="M 440 540 Q 600 565 800 490" fill="none" stroke={C.orange} strokeWidth={4} strokeDasharray="12 12" strokeDashoffset={-signal} opacity={closed ? 0 : other} />
        </g>
        <g opacity={brain}>
          <rect x={110} y={690} width={820} height={325} rx={24} fill={C.panel} />
          <line x1={260} y1={865} x2={780} y2={865} stroke={C.ink} strokeWidth={6} />
          <rect x={465} y={835} width={110} height={60} fill={C.bg} stroke={C.red} strokeWidth={3} strokeDasharray="7 6" />
          <line x1={465} y1={865} x2={465 + 110 * fill} y2={865} stroke={C.orange} strokeWidth={6} />
          <path d="M 340 905 Q 520 980 700 905" fill="none" stroke={C.orange} strokeWidth={3} strokeDasharray="8 8" opacity={fill} />
        </g>
      </Svg>
      <Tag text={closed ? "աջ աչքդ փակ էր" : "2 աչքով"} x={520} y={370} size={40} opacity={two} />
      <div style={{ position: "absolute", left: 250, top: 435, opacity: two }}><EyeIcon size={120} color={C.blue} /></div>
      <div style={{ position: "absolute", left: 250, top: 515, opacity: two * other }}><EyeIcon size={120} closed={closed} color={closed ? C.grey : C.orange} /></div>
      <Tag text="մյուս աչքն" x={700} y={570} width={330} size={32} color={closed ? C.dim : C.orange} opacity={other} />
      <Tag text="շրջապատի պատկերով" x={520} y={750} size={36} color={C.orange} opacity={ramp(t, Q.fill, 0.4)} />
      <Tag text="1 աչքով" x={520} y={980} size={34} opacity={ramp(t, Q.one, 0.35)} />
    </>
  );
};

const Doubt: React.FC<{ t: number }> = ({ t }) => {
  const no = ramp(t, Q.no, 0.35);
  const whole = ramp(t, Q.whole, 0.45);
  return (
    <>
      <Source text="He & Davis, 2001 · Meermeier et al., 2023 · սխեմա" />
      <TestField line />
      <Tag text="մանրամասները վերականգնել չէ" x={520} y={285} size={36} color={C.red} opacity={ramp(t, Q.detail, 0.4)} />
      <Svg>
        <g opacity={no}>
          <line x1={190} y1={805} x2={445} y2={805} stroke={C.dim} strokeWidth={5} />
          <line x1={595} y1={805} x2={850} y2={805} stroke={C.dim} strokeWidth={5} />
          <rect x={445} y={785} width={150} height={40} fill="none" stroke={C.red} strokeWidth={3} strokeDasharray="8 7" />
        </g>
        <line x1={190} y1={950} x2={850} y2={950} stroke={C.orange} strokeWidth={5} opacity={whole} />
      </Svg>
      <Tag text="լույսի ազդանշան չկա" x={520} y={850} size={32} color={C.red} opacity={ramp(t, Q.input, 0.4)} />
      <Tag text="պատկերը կարող է ամբողջական թվալ" x={520} y={1005} size={32} color={C.orange} opacity={whole} />
    </>
  );
};

// The test beats and their silent pauses have NO changing caption pixels or animated surroundings.
const TEST_KEYS = ["showcase", "line_test"];
const CAPTION_PAGES = S.beats.filter((b) => !TEST_KEYS.includes(b.key)).flatMap((b) => b.pages);

export const BlindSpot: React.FC = () => {
  const now = useT();
  const t = Math.min(now, S.beat("takeaway").end);
  const key = [...S.beats].reverse().find((b) => t >= b.start)?.key ?? "hook";
  const fixedTest = TEST_KEYS.includes(key);
  return (
    <AbsoluteFill style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      <Backdrop glow={`${C.orange}12`}>
        {t < Q.anatomy ? <TestScene t={t} mode="first" />
          : t < Q.two ? <Anatomy t={t} />
            : t < Q.line ? <Filling t={t} />
              : t < Q.doubt ? <TestScene t={t} mode="line" />
                : t < Q.closeText ? <Doubt t={t} />
                  : <TestScene t={t} mode="end" />}
      </Backdrop>
      {!fixedTest ? <PortraitCaptions pages={CAPTION_PAGES} end={S.duration + TAIL_S} /> : null}
      <Audio src={staticFile(`blind_spot/${S.audio}`)} />
    </AbsoluteFill>
  );
};
