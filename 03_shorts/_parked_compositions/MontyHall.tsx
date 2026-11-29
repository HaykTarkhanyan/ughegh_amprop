// Parked until narration exists. Original schematic drawings, never archival letters or a real TV episode.
// The three showcase rows are prize placements; the first row's fair host branches share that row's weight.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/monty_hall.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "monty_hall", "portrait");
export const MONTY_FPS = 30;
const TAIL_S = 1.2;
export const MONTY_FRAMES = Math.ceil((S.duration + TAIL_S) * MONTY_FPS);

// All semantic changes use absolute word times; no planned speech durations are embedded here.
const Q = {
  right: S.at("hook", "Ճիշտ"), letters: S.at("hook", "նամակներ"),
  column: S.at("letters", "սյունակագիր"), three: S.at("letters", "3"),
  advantage: S.at("letters", "շահավետ"), degrees: S.at("letters", "գիտական"), viewer: S.at("letters", "դու"),
  dram: S.at("game", "դրամով"), doors: S.at("game", "3"), equal: S.at("game", "հավասար"),
  goats: S.at("game", "այծեր"), select: S.at("game", "Ընտրում"),
  knows: S.at("host_rules", "գիտի"), always: S.at("host_rules", "միշտ", 0),
  offer: S.at("host_rules", "առաջարկում"), fair: S.at("host_rules", "հավասար"),
  first: S.at("choose", "1-ին"), third: S.at("choose", "3-րդը"),
  second: S.at("choose", "2-րդը"), choice: S.at("choose", "Կմնա՞ս"), decide: S.at("choose", "որոշի՛ր"),
  cases: S.at("three_cases", "Նայի՛ր"), initial: S.at("three_cases", "Սկզբում"),
  lose: S.at("three_cases", "պարտվում"), others: S.at("three_cases", "մյուս"),
  reveal: S.at("three_cases", "բացում"), win: S.at("three_cases", "շահում"),
  wrong: S.at("count", "սխալ"), switchOdds: S.at("count", "2/3"), stayOdds: S.at("count", "1/3"),
  doubled: S.at("count", "կրկնապատկվեց"), count: S.at("count", "Հաշվի՛ր"),
  question: S.at("doubt", "մի՞շտ"), uninformed: S.at("doubt", "չգիտի"),
  random: S.at("doubt", "պատահական"), condition: S.at("doubt", "պատահմամբ"),
  halfA: S.at("doubt", "1/2", 0), halfB: S.at("doubt", "1/2", 1),
  procedure: S.at("doubt", "կանոն"), restore: S.at("doubt", "Մեր"), informed: S.at("doubt", "իմանալով"),
  two: S.at("takeaway", "2"), ask: S.at("takeaway", "ինչպե՞ս"),
};
const on = (t: number, cue: number) => ramp(t, cue, 0.35);
const SOURCE = {
  hook: "Marilyn vos Savant, Parade, 1990 · Tierney, 1991 · վերակազմություն",
  letters: "vos Savant, 9.09.1990 · Tierney, 21.07.1991 · վերակազմություն",
  game: "մտավոր խաղ · Rosenthal, 2008",
  choose: "մտավոր խաղ",
};
// The shared SourceLine is 26 px; this source uses 30 px to meet this batch's minimum.
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 110, top: 110, width: 820, color: C.dim, fontFamily: FONT, fontSize: 30, lineHeight: 1.25, textAlign: "center" }}>{text}</div>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;

const Prize: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}>
  <rect x={-42} y={-26} width={84} height={60} rx={6} fill={C.orange} />
  <path d="M -42 -26 L 0 4 L 42 -26" fill="none" stroke={C.bg} strokeWidth={4} />
  {/* Draw the dram sign as a mark, so miniature prize icons contain no undersized text. */}
  <path d="M -9 26 V 10 Q -9 0 3 0 Q 15 0 15 10 V 26 M -17 15 H 20 M -17 21 H 20" fill="none" stroke={C.bg} strokeWidth={3} />
</g>;
const Goat: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}>
  <path d="M -20 -18 Q -48 -58 -26 -60 M 20 -18 Q 48 -58 26 -60" fill="none" stroke={C.dim} strokeWidth={7} />
  <path d="M -28 -24 L -52 -30 L -30 -6 M 28 -24 L 52 -30 L 30 -6" fill={C.ink} />
  <path d="M -29 -24 Q 0 -42 29 -24 L 20 22 L 0 40 L -20 22 Z" fill={C.ink} />
  <circle cx={-12} cy={-6} r={4} fill={C.bg} /><circle cx={12} cy={-6} r={4} fill={C.bg} />
</g>;
const Door: React.FC<{ x: number; y: number; w?: number; h?: number; n: number; open?: number; selected?: boolean; prize?: boolean; numberOn?: number }> = ({ x, y, w = 190, h = 270, n, open = 0, selected = false, prize = false, numberOn = 1 }) => <g>
  <rect x={x - w / 2} y={y} width={w} height={h} rx={12} fill={C.bg} stroke={selected ? C.orange : C.grey} strokeWidth={selected ? 6 : 3} />
  <g opacity={open}>{prize ? <Prize x={x} y={y + h * 0.61} k={Math.min(1, w / 120)} /> : <Goat x={x} y={y + h * 0.61} k={Math.min(1, w / 120)} />}</g>
  <rect x={x - w / 2} y={y} width={Math.max(0, w * (1 - open))} height={h} rx={10} fill={C.panel} stroke={selected ? C.orange : C.grey} strokeWidth={3} />
  <circle cx={x - w / 2 + w * (1 - open) * 0.83} cy={y + h * 0.58} r={5 * (1 - open)} fill={C.orange} />
  <text x={x} y={y - 20} textAnchor="middle" fill={selected ? C.orange : C.ink} fontFamily={FONT} fontSize={34} fontWeight={800} opacity={numberOn}>{n}</text>
</g>;
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color?: string }> = ({ x1, y1, x2, y2, p, color = C.orange }) => {
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g opacity={p}><path d={`M ${x1} ${y1} L ${x} ${y}`} stroke={color} strokeWidth={5} fill="none" /><path d="M -15 -10 L 0 0 L -15 10" transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" stroke={color} strokeWidth={5} /></g>;
};

const Story: React.FC<{ t: number }> = ({ t }) => {
  const inLetters = t >= S.beat("letters").start;
  const drift = Math.max(0, t - Q.letters);
  return <Backdrop><Source text={inLetters ? SOURCE.letters : SOURCE.hook} />
    <Title text="Ճիշտ պատասխանին՝ բողոքի նամակներ" on={on(t, Q.right)} y={270} size={44} />
    <Svg>
      <rect x={130} y={420} width={320} height={390} rx={14} fill={C.ink} stroke={C.orange} strokeWidth={5 * on(t, Q.column)} />
      <rect x={162} y={454} width={256} height={35} fill={C.orange} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={164} y={520 + i * 26} width={i % 3 === 2 ? 172 : 252} height={9} fill={C.grey} opacity={0.65} />)}
      {[570, 730, 890].map((x, i) => <Door key={i} x={x} y={505} w={120} h={220} n={i + 1} numberOn={on(t, Q.three)} />)}
      {/* One recurring envelope is symbolic; it never encodes the number of real letters. */}
      <g opacity={on(t, Q.letters)} transform={`translate(${lerp(950, 330, (drift % 2.2) / 2.2)} ${880 - 45 * Math.sin(Math.PI * (drift % 2.2) / 2.2)}) rotate(-8)`}>
        <rect x={-64} y={-40} width={128} height={80} rx={6} fill={C.panel} stroke={C.red} strokeWidth={4} />
        <path d="M -64 -40 L 0 5 L 64 -40" fill="none" stroke={C.red} strokeWidth={4} />
      </g>
      <Arrow x1={570} y1={780} x2={730} y2={780} p={on(t, Q.advantage)} />
      <circle cx={420} cy={760} r={35 * on(t, Q.degrees)} fill={C.blue} />
    </Svg>
    <Tag text="գիտական աստիճան" x={300} y={952} size={32} width={400} opacity={inLetters ? on(t, Q.degrees) : 0} />
    <Tag text="դու" x={730} y={900} size={42} color={C.orange} width={250} opacity={on(t, Q.viewer)} />
  </Backdrop>;
};

const Game: React.FC<{ t: number }> = ({ t }) => {
  const rules = t >= S.beat("host_rules").start, choosing = t >= S.beat("choose").start;
  const prizeSlot = Math.floor(Math.max(0, t - Q.equal) / 1.5) % 3;
  const alternatives = on(t, Q.equal) * (1 - on(t, Q.goats));
  const opened = choosing ? on(t, Q.third) : rules ? on(t, Q.always) : 0;
  const selected = t >= Q.select;
  return <Backdrop><Source text={choosing ? SOURCE.choose : SOURCE.game} />
    <Svg>
      {[250, 540, 830].map((x, i) => <Door key={i} x={x} y={490} n={i + 1} selected={selected && i === 0} open={i === 2 ? opened : 0} numberOn={on(t, Q.doors)} />)}
      <rect x={724} y={480} width={212} height={290} rx={15} fill="none" stroke={C.blue} strokeWidth={4} opacity={choosing ? on(t, Q.third) : 0} />
      <g opacity={alternatives}><Prize x={[250, 540, 830][prizeSlot]} y={840} /></g>
      <g opacity={on(t, Q.dram) * (1 - alternatives) * (1 - on(t, Q.knows))}><Prize x={540} y={350} /></g>
      {/* A neutral, external illustration identifies the goats without exposing the two closed doors. */}
      <g opacity={on(t, Q.goats) * (1 - on(t, Q.knows))}><Goat x={450} y={880} /><Goat x={630} y={880} /></g>
      <g opacity={on(t, Q.knows)}>
        <rect x={690} y={300} width={210} height={115} rx={16} fill={C.panel} stroke={C.blue} strokeWidth={3} />
        <Prize x={740} y={354} k={0.7} /><path d="M 810 352 L 835 375 L 875 331" fill="none" stroke={C.blue} strokeWidth={6} />
      </g>
      <Arrow x1={830} y1={420} x2={830} y2={472} p={on(t, Q.always)} color={C.blue} />
      <Arrow x1={250} y1={830} x2={540} y2={830} p={on(t, Q.offer)} />
      <circle cx={lerp(250, 540, (Math.max(0, t - Q.offer) % 1.8) / 1.8)} cy={830} r={8} fill={C.orange} opacity={rules && !choosing ? on(t, Q.offer) : 0} />
      <rect x={148} y={490 + 230 * ((Math.max(0, t - Q.select) % 1.8) / 1.8)} width={204} height={5} fill={C.orange} opacity={!rules ? on(t, Q.select) : 0} />
      {/* Equal-length branches: the host could open either goat if the initial choice is the prize. */}
      <g opacity={on(t, Q.fair) * (choosing ? 0 : 1)}>
        <path d="M 540 360 L 490 410 L 410 450 M 540 360 L 590 410 L 670 450" stroke={C.blue} strokeWidth={4} fill="none" />
        <Goat x={410} y={440} k={0.45} /><Goat x={670} y={440} k={0.45} />
      </g>
      {choosing ? <rect x={144} y={480} width={212} height={290} rx={15} fill="none" stroke={C.orange} strokeWidth={3 + 2 * on(t, Q.first)} /> : null}
      <circle cx={540} cy={805} r={9} fill={C.orange} opacity={choosing ? on(t, Q.second) : 0} />
    </Svg>
    <Tag text="գիտի" x={795} y={270} size={32} color={C.blue} width={220} opacity={on(t, Q.knows)} />
    <Tag text="միշտ" x={830} y={870} size={32} color={C.blue} width={200} opacity={rules && !choosing ? on(t, Q.always) : 0} />
    <Tag text="հավասար" x={540} y={270} size={32} color={C.blue} width={250} opacity={rules && !choosing ? on(t, Q.fair) : 0} />
    <Title text="Մնա՞լ, թե՞ փոխել" on={choosing ? on(t, Q.choice) : 0} y={928} size={46} />
    {/* Five-second decision pause stays answer-free; the two selectable doors remain equally styled. */}
    <div style={{ position: "absolute", left: 250, top: 1005, width: 580 * ramp(t, Q.decide, Math.max(0.4, S.slotEnd("choose", 0) - Q.decide), easeInOut), height: 5, background: C.dim, opacity: choosing ? on(t, Q.decide) : 0 }} />
  </Backdrop>;
};

// Finite enumeration, not a sample of repeated games. Full row weight is 1/3 even when it forks.
const Cases: React.FC<{ t: number }> = ({ t }) => {
  const counting = t >= S.beat("count").start;
  const paths = [on(t, Q.lose), on(t, Q.win), on(t, Q.win)];
  return <Backdrop><Source text={SOURCE.game} />
    <Svg>
      {[0, 1, 2].map((prize) => {
        const y = 370 + prize * 210;
        const visible = prize === 0 ? on(t, Q.cases) : on(t, Q.others);
        return <g key={prize} opacity={visible}>
          <rect x={118} y={y - 46} width={830} height={190} rx={20} fill={C.panel} stroke={counting && prize > 0 ? C.orange : C.grey} strokeWidth={3} />
          {[245, 415, 585].map((x, i) => <Door key={i} x={x} y={y + 6} w={110} h={115} n={i + 1} selected={i === 0 && t >= Q.initial} open={1} prize={i === prize} />)}
          {prize === 0 ? <g opacity={on(t, Q.lose)}>
            <Arrow x1={668} y1={y + 45} x2={760} y2={y + 12} p={paths[prize]} color={C.red} />
            <Arrow x1={668} y1={y + 45} x2={760} y2={y + 82} p={paths[prize]} color={C.red} />
            <Goat x={792} y={y + 12} k={0.38} /><Goat x={792} y={y + 82} k={0.38} />
            <path d={`M 847 ${y + 22} l 30 30 m 0 -30 l -30 30`} stroke={C.red} strokeWidth={6} />
          </g> : <g opacity={on(t, Q.reveal)}>
            <path d={`M ${prize === 1 ? 585 : 415} ${y + 18} v 92`} stroke={C.blue} strokeWidth={8} opacity={0.65} />
            <Arrow x1={668} y1={y + 55} x2={790} y2={y + 55} p={paths[prize]} />
            <g opacity={on(t, Q.win)}>
              <Prize x={826} y={y + 55} k={0.55} />
              <path d={`M 870 ${y + 45} l 16 18 l 30 -34`} stroke={C.orange} strokeWidth={6} fill="none" />
            </g>
          </g>}
          {counting ? <circle cx={141} cy={y + 55} r={10} fill={prize === 0 ? C.red : C.orange} opacity={on(t, Q.wrong)} /> : null}
          {prize === 0 ? <g opacity={on(t, Q.stayOdds)}>
            <path d={`M 245 ${y + 135} H 165 V ${y + 10} H 183 M 172 ${y} l 11 10 l -11 10`} stroke={C.blue} strokeWidth={4} fill="none" />
            <path d={`M 140 ${y + 107} l 9 12 l 16 -22`} stroke={C.blue} strokeWidth={4} fill="none" />
          </g> : null}
          {!counting ? <circle cx={lerp(190, 630, (Math.max(0, t - Q.cases) % 1.8) / 1.8)} cy={y + 131} r={5} fill={C.dim} /> : null}
        </g>;
      })}
    </Svg>
    <Tag text="փոխելիս" x={795} y={280} size={32} color={C.orange} width={250} opacity={on(t, Q.lose)} />
    <Tag text="մնալիս" x={245} y={280} size={32} color={C.blue} width={230} opacity={on(t, Q.stayOdds)} />
    <Tag text="Մնալ՝ 1/3" x={300} y={985} size={40} width={350} opacity={on(t, Q.stayOdds)} />
    <Tag text="փոխել՝ 2/3" x={740} y={985} size={40} color={C.orange} width={350} opacity={on(t, Q.switchOdds)} />
    <Tag text="×2" x={540} y={985} size={40} color={C.orange} width={100} opacity={on(t, Q.doubled)} />
    {/* During the explicit counting hold, trace only the already revealed winning arrows. */}
    <Svg>{[0, 1].map((i) => <circle key={i} cx={lerp(668, 790, ((Math.max(0, t - Q.count) + i * 0.5) % 1.8) / 1.8)} cy={635 + i * 210} r={8} fill={C.ink} opacity={on(t, Q.count)} />)}</Svg>
  </Backdrop>;
};

// Six equally weighted (prize, random opening) paths. Conditioning retains four goat paths:
// two keep the prize at the first choice, two put it at the switched choice. The other two reveal the prize.
const RANDOM_PATHS = [0, 1, 2].flatMap((prize) => [1, 2].map((opened) => ({ prize, opened, goat: prize !== opened })));
const Doubt: React.FC<{ t: number }> = ({ t }) => {
  const random = on(t, Q.uninformed), filter = on(t, Q.condition), restore = on(t, Q.restore);
  return <Backdrop><Source text={SOURCE.game} />
    <Svg>
      {[250, 540, 830].map((x, i) => <Door key={i} x={x} y={370} n={i + 1} h={180} selected={i === 0} open={i === 2 ? 1 : 0} />)}
      <g opacity={1 - random + restore}>
        <rect x={660} y={245} width={210} height={80} rx={12} fill={C.panel} stroke={C.blue} strokeWidth={3} /><Prize x={720} y={282} k={0.65} />
        <path d="M 790 280 l 20 20 l 32 -40" stroke={C.blue} strokeWidth={6} fill="none" />
      </g>
      <path d="M 750 244 l 100 80 m 0 -80 l -100 80" stroke={C.red} strokeWidth={5} opacity={random * (1 - restore)} />
      <g opacity={on(t, Q.random) * (1 - restore)}>{RANDOM_PATHS.map((p, i) => {
        const x = 190 + (i % 2) * 420, y = 660 + Math.floor(i / 2) * 116;
        const retained = p.goat ? 1 : 1 - 0.85 * filter;
        return <g key={i} opacity={retained}>
          <rect x={x - 55} y={y - 45} width={350} height={100} rx={12} fill={C.panel} stroke={filter && p.goat ? C.orange : C.grey} strokeWidth={2} />
          <circle cx={x - 38} cy={y + 35} r={6} fill={C.blue} opacity={Math.floor(Math.max(0, t - Q.random) / 0.6) % RANDOM_PATHS.length === i ? 1 : 0.1} />
          <Prize x={x} y={y} k={0.55} />
          <text x={x + 60} y={y + 12} fill={C.ink} fontFamily={FONT} fontSize={32}>{p.prize + 1} → {p.opened + 1}</text>
          {p.goat ? <Goat x={x + 235} y={y} k={0.46} /> : <Prize x={x + 235} y={y} k={0.55} />}
          {!p.goat ? <path d={`M ${x - 40} ${y - 30} l 320 65`} stroke={C.red} strokeWidth={5} opacity={filter} /> : null}
        </g>;
      })}</g>
      <Arrow x1={250} y1={740} x2={540} y2={740} p={restore} />
      <circle cx={lerp(250, 540, (Math.max(0, t - Q.restore) % 1.8) / 1.8)} cy={740} r={8} fill={C.orange} opacity={restore} />
    </Svg>
    <Tag text="մի՞շտ" x={540} y={600} size={38} color={C.orange} opacity={on(t, Q.question) * (1 - on(t, Q.random))} />
    <Tag text="պատահական" x={540} y={600} size={36} opacity={on(t, Q.random) * (1 - restore)} />
    <Tag text="մնալիս՝ 1/2" x={320} y={1002} size={36} width={390} opacity={on(t, Q.halfA) * (1 - restore)} />
    <Tag text="փոխելիս՝ 1/2" x={750} y={1002} size={36} width={390} opacity={on(t, Q.halfB) * (1 - restore)} />
    <Tag text="ուրիշ կանոն" x={540} y={960} size={32} color={C.orange} opacity={on(t, Q.procedure) * (1 - restore)} />
    <Tag text="իմանալով" x={760} y={610} size={38} color={C.blue} opacity={on(t, Q.informed)} width={350} />
    <Tag text="պատահական" x={300} y={845} size={32} width={350} opacity={restore} />
    <Tag text="1/2 · 1/2" x={300} y={905} size={38} width={350} opacity={restore} />
    <Tag text="փոխել՝ 2/3" x={750} y={860} size={42} width={390} color={C.orange} opacity={on(t, Q.informed)} />
  </Backdrop>;
};

const Closing: React.FC<{ t: number }> = ({ t }) => {
  // Clamp all motion before the narration ends. The final frame and the 1.2-second tail hold still.
  const stillT = Math.min(t, S.beat("takeaway").end - 0.1);
  const open = lerp(0.3, 1, ramp(stillT, S.beat("takeaway").start, Math.max(0.4, Q.ask - S.beat("takeaway").start), easeInOut));
  return <Backdrop><Source text={SOURCE.choose} />
    <Svg><Door x={540} y={400} w={290} h={410} n={2} open={open} numberOn={on(t, Q.two)} />
      <rect x={710} y={300} width={180} height={100} rx={12} fill={C.panel} stroke={C.blue} strokeWidth={3} /><Prize x={760} y={348} k={0.7} />
      {/* Host's hand remains connected to the opening door. */}
      <path d={`M 920 690 L ${lerp(655, 405, open)} 650 l -25 -26 q -14 -12 -20 2 l 10 28 l -34 -12 q -18 -3 -14 14 l 44 33 l 38 5`} stroke={C.ink} strokeWidth={10} fill={C.panel} strokeLinejoin="round" />
    </Svg>
    <Title text="Ինչպե՞ս բացվեց դուռը" on={on(t, Q.ask)} y={920} size={50} />
  </Backdrop>;
};

export const MontyHall: React.FC = () => {
  const t = useT();
  const scene = t < S.beat("game").start ? <Story t={t} /> : t < S.beat("three_cases").start ? <Game t={t} /> : t < S.beat("doubt").start ? <Cases t={t} /> : t < S.beat("takeaway").start ? <Doubt t={t} /> : <Closing t={t} />;
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    {scene}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`monty_hall/${S.audio}`)} />
  </AbsoluteFill>;
};
