// Parked until narration exists. All times below are spoken-word cues, in absolute timeline seconds.
// Calendar diagrams are schematic: the clock never skips lived time; the drift bars use rounded modern years.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/leap_years.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, useT } from "./parts";

const S = loadTimeline(TL, "leap_years", "portrait");
export const LEAP_YEARS_FPS = 30;
const TAIL_S = 1.2;
export const LEAP_YEARS_FRAMES = Math.ceil((S.duration + TAIL_S) * LEAP_YEARS_FPS);
const Q = {
  thursday: S.at("hook", "Հինգշաբթիից"), ten: S.at("hook", "10"),
  next: S.at("calendar_jump", "հաջորդ", 0), follow: S.at("calendar_jump", "Հետևի՛ր"),
  lift: S.at("calendar_jump", "ամսաթվերը,"), clock: S.at("calendar_jump", "ժամացույցը"),
  julian: S.at("drift", "Հուլյան"), seasons: S.at("drift", "եղանակների"),
  eleven: S.at("drift", "11"), little: S.at("drift", "քիչ"), years: S.at("drift", "128"),
  day: S.at("drift", "ամբողջ"), reform: S.at("drift", "Ուղղման"), tenDrift: S.at("drift", "10"),
  gregorian: S.at("new_rule", "գրիգորյան"), leap: S.at("new_rule", "նահանջ", 0),
  four: S.at("new_rule", "4-ի"), hundred: S.at("new_rule", "100-ի"), fourHundred: S.at("new_rule", "400-ի"),
  try: S.at("centuries", "Փորձի՛ր"), y1900: S.at("centuries", "1900"), y2000: S.at("centuries", "2000"),
  question: S.at("centuries", "Ո՞րն"), no: S.at("doubt", "ոչ,"), yes: S.at("doubt", "այո"),
  perfect: S.at("doubt", "կատարյա՞լ"), seconds: S.at("doubt", "26"), old: S.at("doubt", "11"),
  church: S.at("armenian_calendar", "եկեղեցին"), adopted: S.at("armenian_calendar", "1923"),
  jerusalem: S.at("armenian_calendar", "Երուսաղեմի"), kept: S.at("armenian_calendar", "հուլյան"),
  etchmiadzin: S.at("christmas", "Էջմիածնում"), jan6: S.at("christmas", "6-ին"),
  jerusalemFeast: S.at("christmas", "Երուսաղեմում"), old6: S.at("christmas", "6-ն"),
  now: S.at("christmas", "հիմա"), jan19: S.at("christmas", "19-ն"), read: S.at("christmas", "կարդա՛"),
  correct: S.at("closing", "ուղղում"), time: S.at("closing", "Ժամանակը"),
};
const JULIAN_YEAR = 365.25, SEASONAL_YEAR = 365.2422;
const isLeap = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const GREGORIAN_YEAR = 365 + Array.from({ length: 400 }, (_, i) => isLeap(i + 1)).filter(Boolean).length / 400;
const JULIAN_SECONDS = (JULIAN_YEAR - SEASONAL_YEAR) * 86400;
const GREGORIAN_SECONDS = (GREGORIAN_YEAR - SEASONAL_YEAR) * 86400;
const SKIPPED = Array.from({ length: 15 - 4 - 1 }, (_, i) => i + 5);
const on = (t: number, at: number) => ramp(t, at, 0.4);
const before = (t: number, key: string) => t < S.beat(key).start;
const progress = (t: number, key: string) => ramp(t, S.beat(key).start, Math.max(0.1, S.slotEnd(key, 0) - S.beat(key).start), easeInOut);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>;
const Text: React.FC<{ text: React.ReactNode; y: number; x?: number; w?: number; size?: number; color?: string; opacity?: number }> =
  ({ text, y, x = 540, w = 880, size = 38, color = C.ink, opacity = 1 }) => <Tag text={text} x={x} y={y} width={w} size={size} color={color} opacity={opacity} />;

// No numbered dial or historical time of day. Its second hand advances at six degrees per second.
const Clock: React.FC<{ t: number; x?: number; y?: number; r?: number; opacity?: number }> = ({ t, x = 540, y = 940, r = 70, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.panel} stroke={C.dim} strokeWidth={4} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r + 9} x2={0} y2={-r + 18} stroke={C.dim} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={r * 0.35} y2={-r * 0.24} stroke={C.ink} strokeWidth={5} />
    <line x1={0} y1={8} x2={0} y2={-r + 22} stroke={C.orange} strokeWidth={4} transform={`rotate(${t * 6})`} />
    <circle r={6} fill={C.orange} />
  </g>
);

const CalendarJump: React.FC<{ t: number }> = ({ t }) => {
  const jumping = !before(t, "calendar_jump");
  const lift = ramp(t, Q.lift, 1.4, easeInOut);
  const traceStart = S.beat("calendar_jump").end;
  const trace = ramp(t, traceStart, Math.max(0.1, S.slotEnd("calendar_jump", 0) - traceStart), easeInOut);
  return <>
    <Text text="4 հոկտեմբերի → 15 հոկտեմբերի" y={290} size={42} />
    <Svg>
      <path d="M220 770 H860 M838 752 L860 770 L838 788" stroke={C.dim} strokeWidth={5} fill="none" />
      {[4, 15].map((d, i) => <g key={d} transform={`translate(${i ? 710 : 370} 590)`}>
        <rect x={-130} y={-100} width={260} height={210} rx={25} fill={C.panel} stroke={i ? C.orange : C.dim} strokeWidth={4} />
        <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={i ? C.orange : C.ink}>{d}</text>
      </g>)}
      {SKIPPED.map((d, i) => <g key={d} opacity={on(t, Q.ten)} transform={`translate(${300 + (i % 5) * 120} ${lerp(400 + Math.floor(i / 5) * 64, 355 + Math.floor(i / 5) * 64, lift)})`}>
        <rect x={-44} y={-34} width={88} height={56} rx={10} fill={C.bg2} stroke={C.red} strokeWidth={2} />
        <text y={7} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.dim}>{d}</text>
        <path d="M-32 15 L32 -22" stroke={C.red} strokeWidth={3} opacity={lift} />
      </g>)}
      <circle cx={lerp(370, 710, jumping ? ramp(t, Q.next, 2, easeInOut) : progress(t, "hook"))} cy={770} r={10} fill={C.orange} />
      <path d="M240 830 H840" stroke={C.orange} strokeWidth={4} opacity={on(t, Q.follow)} />
      {jumping && t >= traceStart ? <circle cx={lerp(240, 840, trace)} cy={830} r={11} fill={C.ink} /> : null}
      <Clock t={t} opacity={jumping ? 1 : 0.4} />
    </Svg>
    <Text text="Հինգշաբթի" x={370} w={300} y={735} size={34} opacity={on(t, Q.thursday)} />
    <Text text="ուրբաթ" x={710} w={300} y={735} size={34} opacity={on(t, Q.thursday)} />
    <Text text="10 ամսաթիվ" y={1040} size={34} color={C.red} opacity={on(t, Q.ten)} />
    <Text text="ժամացույցը շարունակում է գնալ" y={870} size={32} opacity={on(t, Q.clock)} />
  </>;
};

const Drift: React.FC<{ t: number }> = ({ t }) => {
  const separation = ramp(t, Q.eleven, Math.max(0.5, Q.reform - Q.eleven), easeInOut);
  const cycle = progress(t, "drift") * Math.PI * 4;
  return <>
    <Svg>
      <circle cx={540} cy={450} r={100} fill={C.panel} stroke={C.dim} strokeWidth={3} />
      <circle cx={540 + 100 * Math.cos(cycle)} cy={450 + 100 * Math.sin(cycle)} r={13} fill={C.orange} />
      {[630, 750].map((y, i) => <g key={y}>
        <path d={`M200 ${y} H880`} stroke={i ? C.blue : C.orange} strokeWidth={8} />
        <circle cx={lerp(250, 720 + (i ? 0 : 100 * separation), progress(t, "drift"))} cy={y} r={17} fill={i ? C.blue : C.orange} />
      </g>)}
      <path d={`M720 630 H${720 + 100 * separation} V750 H720`} fill="none" stroke={C.red} strokeWidth={4} />
    </Svg>
    <Text text="Հուլյան օրացույց" y={585} size={32} color={C.orange} opacity={on(t, Q.julian)} />
    <Text text="եղանակների շրջան" y={800} size={32} color={C.blue} opacity={on(t, Q.seasons)} />
    <Text text={`Մոտ ${Math.round(JULIAN_SECONDS / 60)} րոպե / տարի`} y={885} color={C.orange} opacity={on(t, Q.eleven)} />
    <Text text={`Մոտ 1 օր / ${Math.round(1 / (JULIAN_YEAR - SEASONAL_YEAR))} տարի`} y={950} opacity={on(t, Q.years)} />
    <Text text="Մոտ 10 օր · հենակետ՝ Նիկիայի ժողով" y={1030} size={30} color={C.dim} opacity={on(t, Q.tenDrift)} />
    <Text text="քիչ" y={450} size={34} opacity={on(t, Q.little) * (1 - on(t, Q.day))} />
  </>;
};

// The rule stays on the same stage through the viewer's choice. Results have no pre-answer colour.
const Rule: React.FC<{ t: number }> = ({ t }) => {
  const doubt = !before(t, "doubt");
  const cmp = doubt ? on(t, Q.seconds) : 0;
  const ruleNodes = [
    { n: 4, at: Q.four, x: 260 }, { n: 100, at: Q.hundred, x: 540 }, { n: 400, at: Q.fourHundred, x: 820 },
  ];
  return <>
    <Text text="գրիգորյան օրացույց" y={315} size={40} opacity={on(t, Q.gregorian)} />
    <Svg>
      <g opacity={1 - on(t, Q.four)}>
        <rect x={400} y={370} width={280} height={210} rx={24} fill={C.panel} stroke={C.dim} strokeWidth={4} />
        <path d="M400 420 H680 M470 420 V580 M540 420 V580 M610 420 V580 M400 500 H680" stroke={C.grey} strokeWidth={3} />
        <rect x={547} y={508} width={56} height={58} rx={8} fill={C.orange} opacity={on(t, Q.leap)} />
      </g>
      <g opacity={1 - cmp}>
        <path d="M260 450 H820" stroke={C.grey} strokeWidth={4} opacity={on(t, Q.hundred)} />
        {ruleNodes.map(({ n, at, x }) => <g key={n} opacity={on(t, at)}>
          <circle cx={x} cy={450} r={75} fill={C.panel} stroke={n === 100 ? C.red : C.orange} strokeWidth={4} />
          <text x={x} y={469} textAnchor="middle" fontFamily={FONT} fontSize={54} fontWeight={800} fill={C.ink}>{n}</text>
        </g>)}
        {/* Both century examples pass 4 and 100; the 400 test separates their routes, only on the answers. */}
        {[{ at: Q.no, x: 325, color: C.red }, { at: Q.yes, x: 755, color: C.orange }].map(({ at, x, color }) => <g key={x} opacity={on(t, at)}>
          <path d={`M260 450 H540 H820 V590 H${x} V625`} fill="none" stroke={color} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, at, .9, easeInOut)} />
        </g>)}
        <text x={875} y={555} textAnchor="middle" fontFamily={FONT} fontSize={42} fill={t >= Q.yes ? C.orange : C.red} opacity={on(t, Q.no)}>{t >= Q.yes ? "✓" : "×"}</text>
        {/* A neutral scanning marker gives the silent choice an activity without revealing an answer. */}
        <circle cx={lerp(250, 830, progress(t, before(t, "centuries") ? "new_rule" : doubt ? "doubt" : "centuries"))} cy={570} r={9} fill={C.dim} />
      </g>
      {[1900, 2000].map((y, i) => {
        const reveal = on(t, i ? Q.yes : Q.no);
        const x = i ? 755 : 325;
        return <g key={y} opacity={on(t, i ? Q.y2000 : Q.y1900)}>
          <rect x={x - 170} y={lerp(625, 400, cmp)} width={340} height={180} rx={24} fill={C.panel} stroke={reveal ? isLeap(y) ? C.orange : C.red : C.dim} strokeWidth={4} />
          <text x={x} y={lerp(705, 480, cmp)} textAnchor="middle" fontFamily={FONT} fontSize={64} fontWeight={900} fill={C.ink}>{y}</text>
          <text x={x} y={lerp(770, 545, cmp)} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={isLeap(y) ? C.orange : C.red} opacity={reveal}>{isLeap(y) ? "այո" : "ոչ"}</text>
        </g>;
      })}
      <g opacity={cmp}>
        <rect x={220} y={770} width={640 * GREGORIAN_SECONDS / JULIAN_SECONDS} height={32} rx={8} fill={C.orange} />
        <rect x={220} y={925} width={640 * on(t, Q.old)} height={32} rx={8} fill={C.red} />
        <circle cx={220 + 640 * progress(t, "doubt")} cy={1000} r={8} fill={C.dim} />
      </g>
    </Svg>
    <Text text="նահանջ տարի" y={900} opacity={on(t, Q.leap) * (1 - on(t, Q.try))} />
    <Text text="սովորաբար նահանջ" x={260} w={260} y={550} size={30} opacity={on(t, Q.four) * (1 - on(t, Q.try))} />
    <Text text="միայն" x={540} w={200} y={550} size={30} opacity={on(t, Q.fourHundred) * (1 - on(t, Q.try))} />
    <Text text="նահանջ" x={820} w={220} y={550} size={30} color={C.orange} opacity={on(t, Q.fourHundred) * (1 - on(t, Q.try))} />
    <Text text="Ո՞րն է նահանջ" y={905} size={44} color={C.orange} opacity={on(t, Q.question) * (1 - on(t, Q.no))} />
    <Text text="կատարյա՞լ" y={970} size={38} opacity={on(t, Q.perfect) * (1 - cmp)} />
    <Text text={`Մոտ ${Math.round(GREGORIAN_SECONDS)} վայրկյան / տարի`} y={700} size={38} color={C.orange} opacity={cmp} />
    <Text text={`Մոտ ${Math.round(JULIAN_SECONDS / 60)} րոպե / տարի`} y={865} size={38} color={C.red} opacity={on(t, Q.old)} />
  </>;
};

const ChurchCalendars: React.FC<{ t: number }> = ({ t }) => {
  const feast = !before(t, "christmas");
  const a = feast ? 1 : on(t, Q.church), b = feast ? 1 : on(t, Q.jerusalem);
  const scan = feast ? ramp(t, Q.read, Math.max(0.2, S.slotEnd("christmas", 0) - Q.read), easeInOut) : progress(t, "armenian_calendar");
  return <>
    <Text text="Հայ առաքելական եկեղեցի" y={320} size={40} opacity={a} />
    <Svg>
      <Clock t={t} x={540} y={620} r={90} opacity={1 - a} />
      <path d="M540 365 V420 M315 450 V420 H765 V450" stroke={C.dim} strokeWidth={4} opacity={a} fill="none" />
      <rect x={145} y={470} width={340} height={310} rx={24} fill={C.panel} stroke={C.orange} strokeWidth={3} opacity={a} />
      <rect x={595} y={470} width={340} height={310} rx={24} fill={C.panel} stroke={C.blue} strokeWidth={3} opacity={b} />
      <path d="M200 910 H880" stroke={C.dim} strokeWidth={4} opacity={feast ? 1 : 0.3} />
      <circle cx={lerp(220, 860, scan)} cy={910} r={11} fill={C.orange} />
      <path d="M765 780 V850 H740 V910" stroke={C.blue} strokeWidth={4} fill="none" opacity={on(t, Q.jan19)} />
      <path d="M315 780 V850 H220 V910" stroke={C.orange} strokeWidth={4} fill="none" opacity={on(t, Q.jan6)} />
    </Svg>
    <Text text="գրիգորյան օրացույց" x={315} w={310} y={535} size={30} color={C.orange} opacity={a} />
    <Text text="հուլյան օրացույց" x={765} w={310} y={535} size={30} color={C.blue} opacity={on(t, Q.kept)} />
    <Text text="1923" x={315} w={300} y={635} size={62} opacity={on(t, Q.adopted) * (feast ? 0 : 1)} />
    <Text text="Երուսաղեմ" x={765} w={310} y={710} size={34} opacity={feast ? on(t, Q.jerusalemFeast) : b} />
    <Text text="Էջմիածին" x={315} w={310} y={710} size={34} opacity={on(t, Q.etchmiadzin)} />
    <Text text="հունվարի 6" x={315} w={300} y={635} size={38} opacity={on(t, Q.jan6)} />
    <Text text="հունվարի 6" x={765} w={300} y={635} size={38} opacity={on(t, Q.old6)} />
    <Text text="Հին տոմարի հունվարի 6" x={740} w={440} y={960} size={30} color={C.blue} opacity={on(t, Q.old6)} />
    <Text text="= նոր տոմարի հունվարի 19" x={740} w={440} y={1020} size={30} color={C.orange} opacity={on(t, Q.jan19)} />
    <Text text="հիմա" x={220} w={200} y={1035} size={32} color={C.dim} opacity={on(t, Q.now)} />
    {/* Etchmiadzin's day remains separate from Jerusalem's same-day conversion. */}
    <Text text="6" x={220} w={80} y={870} size={32} opacity={on(t, Q.jan6)} />
    <Text text="19" x={740} w={80} y={870} size={32} opacity={on(t, Q.jan19)} />
  </>;
};

export const LeapYears: React.FC = () => {
  const rawT = useT();
  const t = Math.min(rawT, S.beat("closing").end); // a completely still final tail
  const beat = S.beats.find((b, i) => t >= b.start && (i === S.beats.length - 1 || t < S.beats[i + 1].start)) ?? S.beats[0];
  const sources: Record<string, string> = {
    hook: "USNO · Գրիգոր XIII, 1582 · նոր տոմարին առաջին անցման վայրերում",
    calendar_jump: "USNO · Գրիգոր XIII, 1582 · նոր տոմարին առաջին անցման վայրերում",
    drift: "USNO · հաշվարկ՝ կլորացված տարվա երկարություններից · Գրիգոր XIII, 1582 · հենակետ՝ Նիկիայի ժողով",
    new_rule: "USNO · Leap Years", centuries: "USNO · Leap Years",
    doubt: "USNO · մոտավոր համեմատություն՝ 365,2425 և 365,2422 օր",
    armenian_calendar: "Մեծ Բրիտանիայի թեմ · 1923 · Արևմտյան Եվրոպայի պատվիրակություն · Երուսաղեմի բացառություն",
    christmas: "Մայր Աթոռ, 2026 · ԱՄՆ Արևելյան թեմի ուխտագնացության ծրագիր, 2026",
  };
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    <Backdrop>
      <Text text={sources[beat.key] ?? ""} y={155} size={30} color={C.dim} />
      {before(t, "drift") ? <CalendarJump t={t} /> : before(t, "new_rule") ? <Drift t={t} /> : before(t, "armenian_calendar") ? <Rule t={t} /> : before(t, "closing") ? <ChurchCalendars t={t} /> : <>
        <Svg>
          <path d="M200 730 H880 M200 790 H880" stroke={C.dim} strokeWidth={5} />
          <circle cx={lerp(240, 840, progress(t, "closing"))} cy={lerp(790, 730, on(t, Q.correct))} r={14} fill={C.orange} />
          <Clock t={t} y={520} r={120} />
        </Svg>
        <Text text="Ժամանակը շարունակում է գնալ" y={910} size={48} color={C.orange} opacity={on(t, Q.time)} />
      </>}
    </Backdrop>
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`leap_years/${S.audio}`)} />
  </AbsoluteFill>;
};
