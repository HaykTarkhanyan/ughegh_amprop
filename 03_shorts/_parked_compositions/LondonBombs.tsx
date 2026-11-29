// Original schematics. No impact coordinates, real study boundary or reconstructed London map is invented.
// Clarke's six-category frequency table is the showcase; the wider southward pattern is qualitative only.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/london_bombs.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "london_bombs", "portrait");
export const LONDON_FPS = 30;
const TAIL_S = 1.2;
export const LONDON_FRAMES = Math.ceil((S.duration + TAIL_S) * LONDON_FPS);
const Q = {
  three: S.at("hook", "3"), zero: S.at("hook", "ոչ"), question: S.at("hook", "Հատո՞ւկ"),
  london: S.at("target", "Լոնդոնին"), flying: S.at("target", "ֆաու-1"),
  intended: S.at("target", "միտումնավոր"), clusters: S.at("target", "կուտակումները"), chance: S.at("target", "պատահական"),
  area: S.at("study", "144"), tiles: S.at("study", "576"), impacts: S.at("study", "537"),
  side: S.at("study", "500"), yerevan: S.at("study", "Երևանի"), wide: S.at("study", "լայն"),
  empty: S.at("counts", "229"), triple: S.at("counts", "35"),
  both: S.at("counts", "Նայի՛ր"), surprising: S.at("counts", "զարմանալի"),
  poisson: S.at("model", "Պուասոնի"), independent: S.at("model", "անկախ"),
  density: S.at("model", "խտությունը"), prediction: S.at("model", "կանխատեսում"),
  uneven: S.at("model", "Պատահականը"),
  pairs: S.at("showcase", "զույգ"), white: S.at("showcase", "Սպիտակները"),
  orange: S.at("showcase", "նարնջագույնները"), close: S.at("showcase", "մոտ"),
  multiple: S.at("showcase", "բազմակի"), compareZero: S.at("showcase", "0"), compareThree: S.at("showcase", "3"),
  whole: S.at("doubt", "ամբողջ"), no: S.at("doubt", "Ոչ"), south: S.at("doubt", "հարավում"),
  local: S.at("doubt", "ընտրված"), fit: S.at("doubt", "մոտ"), conclusion: S.at("doubt", "չգտան"),
  cluster: S.at("takeaway", "Կուտակումը"), proof: S.at("takeaway", "ապացույց"),
};
const on = (t: number, cue: number) => ramp(t, cue, 0.4);
const OBS = [229, 211, 93, 35, 7, 1];
// Exact printed table, independently recomputed in the external Python check with mean 537/576.
const EXPECTED = [226.74, 211.39, 98.54, 30.62, 7.14, 1.57];
const CATEGORY = ["0", "1", "2", "3", "4", "5+"];
const dec = (n: number) => n.toFixed(2).replace(".", ",");
const SOURCES = {
  data: "R. D. Clarke, 1946 · տվյալների սխեմա",
  target: "V-1 · 1944-1945 · Evans & Delaney, 2018 · Shaw & Shaw, 2019 · նկարազարդում",
  study: "R. D. Clarke, 1946 · չափի համեմատություն · տվյալների սխեմա",
  model: "R. D. Clarke, 1946",
  doubt: "R. D. Clarke, 1946 · Shaw & Shaw, 2019 · սխեմա",
};
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 110, top: 110, width: 820, color: C.dim, fontFamily: FONT, fontSize: 30, lineHeight: 1.25, textAlign: "center" }}>{text}</div>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;
const Tile: React.FC<{ x: number; y: number; side?: number; hits: number; color?: string; opacity?: number }> = ({ x, y, side = 180, hits, color = C.ink, opacity = 1 }) => <g opacity={opacity}>
  <rect x={x} y={y} width={side} height={side} rx={Math.min(12, side / 8)} fill={C.panel} stroke={color} strokeWidth={side > 60 ? 3 : 1} />
  {Array.from({ length: hits }, (_, i) => <circle key={i} cx={x + side * [0.3, 0.7, 0.45][i % 3]} cy={y + side * [0.3, 0.55, 0.75][i % 3]} r={side * 0.07} fill={C.red} />)}
</g>;

const Hook: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.data} />
  <Svg><Tile x={175} y={470} side={260} hits={3} /><Tile x={645} y={470} side={260} hits={0} />
    <circle cx={305} cy={600} r={155 + 5 * Math.sin(t * 3)} fill="none" stroke={C.red} strokeWidth={3} opacity={on(t, Q.question)} />
    <circle cx={775} cy={600} r={155 + 5 * Math.sin(t * 3)} fill="none" stroke={C.dim} strokeWidth={3} opacity={on(t, Q.question)} />
  </Svg>
  <Tag text="3 հարված" x={305} y={815} size={44} opacity={on(t, Q.three)} width={330} />
  <Tag text="0 հարված" x={775} y={815} size={44} opacity={on(t, Q.zero)} width={330} />
  <Tag text="Հատո՞ւկ" x={540} y={960} size={48} color={C.orange} opacity={on(t, Q.question)} />
</Backdrop>;

const Target: React.FC<{ t: number }> = ({ t }) => {
  const flight = (Math.max(0, t - Q.flying) % 2.4) / 2.4;
  return <Backdrop><Source text={SOURCES.target} />
    <Svg>
      {/* The hook's category examples persist until the historical context has named the city. */}
      <g opacity={1 - on(t, Q.london)}><Tile x={220} y={470} hits={3} /><Tile x={680} y={470} hits={0} /></g>
      <g opacity={on(t, Q.london)}>
        <circle cx={650} cy={750} r={190} fill={C.panel} stroke={C.grey} strokeWidth={3} />
        <circle cx={650} cy={750} r={120} fill="none" stroke={C.orange} strokeWidth={3} opacity={on(t, Q.intended)} />
        <path d="M 650 535 V 590 M 650 910 V 965 M 435 750 H 490 M 810 750 H 865" stroke={C.orange} strokeWidth={4} opacity={on(t, Q.intended)} />
      </g>
      <g opacity={on(t, Q.flying)} transform={`translate(${lerp(200, 570, flight)} ${lerp(370, 570, flight)}) rotate(29)`}>
        <path d="M -110 -13 L 95 -13 L 120 0 L 90 15 L -110 15 L -122 4 Z M -28 -13 L -56 -85 L -15 -85 L 29 -13 M -35 15 L -63 85 L -18 85 L 29 15 M -90 -13 L -114 -47 L -88 -47 L -64 -13" fill={C.dim} stroke={C.ink} strokeWidth={3} />
        <rect x={-75} y={-33} width={96} height={15} rx={5} fill={C.ink} />
      </g>
      <g opacity={on(t, Q.clusters)}><Tile x={240} y={540} side={130} hits={3} /><Tile x={820} y={860} side={110} hits={0} /></g>
    </Svg>
    <Tag text="Լոնդոն" x={650} y={750} size={48} opacity={on(t, Q.london)} width={330} />
    <Tag text="պատահական" x={540} y={1005} size={40} color={C.orange} opacity={on(t, Q.chance)} />
  </Backdrop>;
};

const Study: React.FC<{ t: number }> = ({ t }) => {
  const grid = on(t, Q.tiles), zoom = ramp(t, Q.side, 1.2, easeInOut);
  return <Backdrop><Source text={SOURCES.study} />
    <Title text="144 քառակուսի կիլոմետր" on={on(t, Q.area) * (1 - grid)} y={280} size={40} />
    <Svg>
      <g opacity={1 - zoom}>
        <rect x={252} y={380} width={576} height={576} rx={4} fill={C.panel} stroke={C.ink} strokeWidth={3} />
        <rect x={252} y={380} width={576} height={576} rx={4} fill="none" stroke={C.orange} strokeWidth={4} strokeDasharray="2304" strokeDashoffset={2304 * (1 - ramp(t, Q.area, Math.max(1, Q.tiles - Q.area), easeInOut))} opacity={on(t, Q.area) * (1 - grid)} />
        {/* 24 x 24 is a schematic collection of exactly 576 cells, never a recovered study boundary. */}
        {Array.from({ length: 576 }, (_, i) => <rect key={i} x={254 + (i % 24) * 24} y={382 + Math.floor(i / 24) * 24} width={20} height={20} fill={C.bg2} stroke={C.grey} strokeWidth={1} opacity={grid * ramp(t, Q.tiles + (i / 576) * 1.2, 0.3)} />)}
        <rect x={254} y={382 + 540 * ((Math.max(0, t - Q.tiles) % 2) / 2)} width={570} height={4} fill={C.orange} opacity={grid} />
      </g>
      <g opacity={zoom}>
        <Tile x={320} y={405} side={440} hits={0} color={C.orange} />
        <path d="M 320 885 H 760 M 320 870 V 900 M 760 870 V 900" fill="none" stroke={C.ink} strokeWidth={4} />
        <path d="M 800 405 V 845 M 785 405 H 815 M 785 845 H 815" fill="none" stroke={C.ink} strokeWidth={4} opacity={on(t, Q.wide)} />
      </g>
    </Svg>
    <Tag text="576 քառակուսի" x={540} y={305} size={42} color={C.orange} opacity={grid * (1 - zoom)} />
    <Tag text="537 հարված" x={540} y={1005} size={40} opacity={on(t, Q.impacts) * (1 - zoom)} />
    <Tag text="500 մ" x={540} y={935} size={42} opacity={zoom} />
    <Tag text="500 մ" x={885} y={630} size={36} width={150} opacity={on(t, Q.wide)} />
    <Title text="Երևանի քո թաղամասում" on={on(t, Q.yerevan)} y={280} size={42} />
  </Backdrop>;
};

// Both series always use exactly the same baseline, count-to-height scale and category centres.
const Chart: React.FC<{ t: number; expected: number; compact?: boolean; focus?: number; still?: boolean }> = ({ t, expected, compact = false, focus = 0, still = false }) => {
  const baseline = compact ? 960 : 900, scale = compact ? 0.72 : 1.85;
  return <>
    <Svg>
      {!compact ? [0, 100, 200].map((tick) => <g key={tick}>
        <line x1={145} x2={965} y1={baseline - tick * scale} y2={baseline - tick * scale} stroke={C.grey} strokeWidth={tick === 0 ? 3 : 1} />
        <text x={132} y={baseline - tick * scale + 10} textAnchor="end" fill={C.dim} fontFamily={FONT} fontSize={30}>{tick}</text>
      </g>) : <line x1={145} x2={965} y1={baseline} y2={baseline} stroke={C.grey} strokeWidth={3} />}
      {OBS.map((count, i) => {
        const x = 190 + i * 140, top = baseline - Math.max(count, EXPECTED[i]) * scale;
        const highlighted = focus > 0 && (i === 0 || i === 3);
        return <g key={i}>
          <rect x={x - 33} y={baseline - count * scale} width={29} height={count * scale} fill={C.ink} />
          <rect x={x + 7} y={baseline - EXPECTED[i] * scale * expected} width={29} height={EXPECTED[i] * scale * expected} fill={C.bg} stroke={C.orange} strokeWidth={3} opacity={expected} />
          {highlighted ? <rect x={x - 54} y={top - 89} width={108} height={baseline - top + 145} rx={13} fill="none" stroke={C.orange} strokeWidth={3} opacity={focus} /> : null}
          <text x={x} y={top - 49} textAnchor="middle" fill={C.ink} fontFamily={FONT} fontSize={30} fontWeight={750}>{count}</text>
          <text x={x} y={top - 13} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontSize={30} fontWeight={750} opacity={expected}>{dec(EXPECTED[i])}</text>
          <text x={x} y={baseline + 44} textAnchor="middle" fill={highlighted ? C.orange : C.ink} fontFamily={FONT} fontSize={34} fontWeight={800}>{CATEGORY[i]}</text>
          {!compact && !still && highlighted ? <circle cx={x} cy={baseline + 62} r={4 + 2 * Math.sin(t * 3)} fill={C.orange} /> : null}
        </g>;
      })}
    </Svg>
    {!compact ? <><Tag text="քառակուսի" x={215} y={355} size={30} color={C.dim} width={220} />
      <Tag text="հարված" x={540} y={1008} size={32} color={C.dim} /></> : null}
  </>;
};

const Counts: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.data} />
  <Tag text="229 դատարկ" x={310} y={320} size={38} width={390} opacity={on(t, Q.empty)} />
  <Tag text="35-ը՝ 3 հարվածով" x={770} y={320} size={36} width={400} opacity={on(t, Q.triple)} />
  <Svg>
    {/* Frequency groups: separated containers, no suggestion of geographic adjacency. */}
    <rect x={120} y={375} width={390} height={290} rx={18} fill={C.panel} stroke={C.grey} strokeWidth={2} />
    <rect x={570} y={375} width={390} height={290} rx={18} fill={C.panel} stroke={C.grey} strokeWidth={2} />
    {Array.from({ length: 229 }, (_, i) => <Tile key={i} x={143 + (i % 20) * 17} y={400 + Math.floor(i / 20) * 19} side={13} hits={0} opacity={on(t, Q.empty)} />)}
    {Array.from({ length: 35 }, (_, i) => <Tile key={i} x={600 + (i % 7) * 48} y={400 + Math.floor(i / 7) * 48} side={37} hits={3} opacity={on(t, Q.triple)} />)}
    <circle cx={lerp(310, 770, 0.5 + 0.5 * Math.sin(Math.max(0, t - Q.surprising) * 2))} cy={698} r={9} fill={C.orange} opacity={on(t, Q.surprising)} />
  </Svg>
  <div style={{ opacity: on(t, Q.both) }}><Chart t={t} expected={0} compact /></div>
</Backdrop>;

const Model: React.FC<{ t: number }> = ({ t }) => {
  const showcasing = t >= S.beat("showcase").start;
  const expected = on(t, Q.prediction);
  const focus = Math.max(on(t, Q.uneven) * (1 - on(t, Q.pairs)), on(t, Q.compareZero));
  return <Backdrop><Source text={SOURCES.model} />
    <Title text={showcasing ? "Դիտվածը և մոդելի կանխատեսումը" : "Պուասոնի բաշխում"} on={showcasing ? on(t, Q.pairs) : on(t, Q.poisson)} y={250} size={40} />
    <Chart t={t} expected={expected} focus={focus} />
    <Tag text="դիտված" x={430} y={355} size={30} width={180} opacity={showcasing ? on(t, Q.white) : 0} />
    <Tag text="մոդելի կանխատեսումը" x={730} y={355} size={30} color={C.orange} width={380} opacity={showcasing ? on(t, Q.orange) : 0} />
    <Svg>
      {/* Independent arrivals, a model illustration above the chart; never observed historical positions. */}
      <g opacity={on(t, Q.independent) * (1 - on(t, Q.prediction))}>{[0, 1, 2].map((i) => {
        const phase = (Math.max(0, t - Q.independent) / 1.6 + [0, 0.37, 0.81][i]) % 1;
        return <g key={i}><rect x={420 + i * 90} y={325} width={64} height={68} fill={C.panel} stroke={C.grey} strokeWidth={2} /><circle cx={452 + i * 90} cy={320 + phase * 65} r={5} fill={C.orange} /></g>;
      })}</g>
      <path d="M 167 400 H 913" stroke={C.orange} strokeWidth={2} strokeDasharray="5 10" opacity={on(t, Q.density) * (1 - on(t, Q.prediction))} />
      <path d="M 168 990 H 913" stroke={C.ink} strokeWidth={3} opacity={on(t, Q.close)} />
      <circle cx={610} cy={966} r={9} fill={C.orange} opacity={on(t, Q.multiple)} />
      <circle cx={190} cy={966} r={9} fill={C.orange} opacity={on(t, Q.compareZero)} />
      <circle cx={610} cy={966} r={12} fill="none" stroke={C.orange} strokeWidth={3} opacity={on(t, Q.compareThree)} />
      <circle cx={lerp(167, 913, (Math.max(0, t - Q.poisson) % 2) / 2)} cy={990} r={5} fill={C.dim} opacity={on(t, Q.poisson)} />
    </Svg>
  </Backdrop>;
};

const Doubt: React.FC<{ t: number }> = ({ t }) => {
  const wider = on(t, Q.whole) * (1 - on(t, Q.local));
  return <Backdrop><Source text={SOURCES.doubt} />
    <div style={{ opacity: 1 - 0.88 * wider }}><Chart t={t} expected={1} focus={on(t, Q.fit)} />
      <Svg><rect x={150} y={390} width={800} height={595} rx={20} fill="none" stroke={C.blue} strokeWidth={3} opacity={on(t, Q.no)} /></Svg>
    </div>
    <Svg>
      {/* Detached qualitative scheme: the arrow indicates a direction, not a measured density magnitude. */}
      <g opacity={wider}>
        <rect x={270} y={350} width={540} height={550} rx={28} fill={C.panel} stroke={C.grey} strokeWidth={3} />
        <path d="M 540 470 V 780 M 505 740 L 540 780 L 575 740" fill="none" stroke={C.orange} strokeWidth={8} opacity={on(t, Q.south)} />
        <path d={`M 360 ${lerp(460, 830, (Math.max(0, t - Q.whole) % 2) / 2)} H 720`} stroke={C.dim} strokeWidth={2} />
      </g>
    </Svg>
    <Tag text="ամբողջ Լոնդոնի" x={540} y={310} size={38} opacity={wider} />
    <Tag text="հարավում ավելի մեծ խտություն" x={540} y={950} size={34} color={C.orange} opacity={wider * on(t, Q.south)} />
    <Title text={t >= Q.conclusion ? "լրացուցիչ կուտակումների նշան չգտան" : "ընտրված տարածքում"} on={on(t, Q.local)} y={250} size={36} />
  </Backdrop>;
};

const Closing: React.FC<{ t: number }> = ({ t }) => <Backdrop><Source text={SOURCES.model} />
  <Chart t={S.beat("takeaway").start} expected={1} focus={1} still />
  <Title text="Կուտակումը դեռ հատուկ պատճառի ապացույց չէ" on={on(t, Q.cluster)} y={240} size={40} />
  <Svg><path d="M 180 1017 H 900" stroke={C.orange} strokeWidth={4} opacity={on(t, Q.proof)} /></Svg>
</Backdrop>;

export const LondonBombs: React.FC = () => {
  const t = useT();
  const scene = t < S.beat("target").start ? <Hook t={t} /> : t < S.beat("study").start ? <Target t={t} /> : t < S.beat("counts").start ? <Study t={t} /> : t < S.beat("model").start ? <Counts t={t} /> : t < S.beat("doubt").start ? <Model t={t} /> : t < S.beat("takeaway").start ? <Doubt t={t} /> : <Closing t={t} />;
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    {scene}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`london_bombs/${S.audio}`)} />
  </AbsoluteFill>;
};
