// Actual object/entrance photos stay separate from the schematic reconstruction. No ancient wearer is staged.
// Assets: areni_shoe/assets/credits.json; copy the two JPGs to public/areni_shoe when enabling this composition.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile } from "remotion";
import TL from "../data/areni_shoe.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, useT } from "./parts";

const S = loadTimeline(TL, "areni_shoe", "portrait");
export const ARENI_SHOE_FPS = 30;
const TAIL_S = 1.2;
export const ARENI_SHOE_FRAMES = Math.ceil((S.duration + TAIL_S) * ARENI_SHOE_FPS);
const Q = {
  age: S.at("hook", "5500"), laces: S.at("hook", "կապիչներն"),
  cave: S.at("find", "Արենի-1"), leather: S.at("find", "կաշվե"), shape: S.at("find", "Ձևն"), piece: S.at("find", "կտոր"),
  holes: S.at("construction", "անցքերին՝"), four: S.at("construction", "4"), fifteen: S.at("construction", "15"),
  thread: S.at("construction", "Կապիչներն"), fold: S.at("construction", "հավաքում"), sole: S.at("construction", "ներբան"),
  right: S.at("construction", "աջ"), wear: S.at("construction", "մաշվածքն"),
  length: S.at("construction", "24,5"), size: S.at("construction", "37"), trace: S.at("construction", "Աչքով"),
  three: S.at("dating_comparison", "3"), interval: S.at("dating_comparison", "միջակայքն"),
  compare: S.at("dating_comparison", "համեմատի՛ր"), older: S.at("dating_comparison", "հին"),
  category: S.at("doubt", "կաշվե", 0), sandals: S.at("doubt", "սանդալներ"), invention: S.at("doubt", "գյուտի"), known: S.at("doubt", "Գիտենք՝"),
  cool: S.at("preservation", "զով"), dry: S.at("preservation", "չոր"), stable: S.at("preservation", "կայուն"),
  dung: S.at("preservation", "գոմաղբի"), together: S.at("preservation", "միասին"),
  grass: S.at("grass", "խոտ"), warm: S.at("grass", "տաք"), keepShape: S.at("grass", "ձևը"),
  museum: S.at("closing", "թանգարանի"), remains: S.at("closing", "մնացել"), unknown: S.at("closing", "տիրոջը"),
};
const BACK_PAIRS = 4, TOP_PAIRS = 15, LENGTH_CM = 24.5, EU_SIZE = 37;
const ARENI_BCE = [3627, 3377] as const, OTZI_BCE = [3365, 3118] as const;
const on = (t: number, at: number) => ramp(t, at, 0.4);
const progress = (t: number, key: string) => ramp(t, S.beat(key).start, Math.max(0.1, S.slotEnd(key, 0) - S.beat(key).start), easeInOut);
const Text: React.FC<{ text: React.ReactNode; x?: number; y: number; w?: number; size?: number; color?: string; opacity?: number }> =
  ({ text, x = 540, y, w = 880, size = 36, color = C.ink, opacity = 1 }) => <Tag text={text} x={x} y={y} width={w} size={size} color={color} opacity={opacity} />;
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => <svg width={1080} height={1920} style={{ position: "absolute", opacity }}>{children}</svg>;

// CSS crop isolates the photographed upper shoe, excluding the figure's Latin ruler and magnification labels.
// Source dimensions 1245 x 2400; the crop includes the whole upper and its surviving laces, not a generated shoe.
const ShoePhoto: React.FC<{ x: number; y: number; w: number; h: number; move?: number; opacity?: number }> = ({ x, y, w, h, move = 0, opacity = 1 }) => {
  const crop = { x: 32, y: 710, w: 500, h: 1160 };
  const scale = Math.min(w / crop.w, h / crop.h) * (1 + move * 0.025);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 24, opacity, background: C.ink }}>
    <div style={{ position: "absolute", left: (w - crop.w * scale) / 2, top: (h - crop.h * scale) / 2, width: crop.w * scale, height: crop.h * scale, overflow: "hidden" }}>
      <Img src={staticFile("areni_shoe/shoe.jpg")} style={{ position: "absolute", width: 1245 * scale, height: 2400 * scale, maxWidth: "none", left: -crop.x * scale, top: -crop.y * scale }} />
    </div>
  </div>;
};

// A neutral top-view single-piece wrap. The outline is explanatory, not a recovered cutting pattern.
type P = { x: number; y: number };
const eyeletPairs = (n: number, y0: number, pitch: number, x: number): [P, P][] => Array.from({ length: n }, (_, i) => [{ x: -x, y: y0 + i * pitch }, { x, y: y0 + i * pitch }]);
const lacePoints = (pairs: [P, P][]) => pairs.flatMap((pair, i) => i % 2 ? [pair[1], pair[0]] : pair);
const polyline = (pts: P[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");
const along = (pts: P[], k: number): P => {
  const lengths = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  let left = lengths.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k));
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) return { x: lerp(pts[i].x, pts[i + 1].x, left / lengths[i]), y: lerp(pts[i].y, pts[i + 1].y, left / lengths[i]) };
    left -= lengths[i];
  }
  return pts[pts.length - 1];
};
const Wrap: React.FC<{ x: number; y: number; scale?: number; fold: number; back: number; top: number; thread: number; trace?: number; foot?: number; grass?: number; wear?: number }> =
  ({ x, y, scale = 1, fold, back, top, thread, trace = 0, foot = 0, grass = 0, wear = 0 }) => {
  const outer = lerp(190, 112, fold), seam = lerp(150, 26, fold);
  const bp = eyeletPairs(BACK_PAIRS, 160, 24, seam), tp = eyeletPairs(TOP_PAIRS, -225, 24, seam);
  const points = [...lacePoints(tp), ...lacePoints(bp)];
  const dot = along(points, trace);
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d={`M-40 -285 Q${outer} -305 ${outer} -105 L${outer * 0.75} 190 Q${outer * 0.65} 290 -15 290 Q${-outer * 0.8} 285 ${-outer * 0.78} 160 L${-outer} -115 Q${-outer} -270 -40 -285Z`} fill={C.khaki} stroke={C.ink} strokeWidth={4} />
    <path d="M-25 -250 Q75 -265 80 -160 L55 180 Q45 245 -15 245 Q-70 220 -55 130 L-75 -140 Q-85 -230 -25 -250Z" fill={C.grey} opacity={0.35 * foot} />
    <path d={`M${-seam} -245 Q${-seam - 20} 0 ${-seam} 250 M${seam} -245 Q${seam + 20} 0 ${seam} 250`} fill="none" stroke={C.bg2} strokeWidth={3} opacity={fold} />
    {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${-45 + (i % 6) * 16} ${100 + Math.floor(i / 6) * 25} l${i % 2 ? 20 : -16} -75`} stroke={C.orange} strokeWidth={3} opacity={grass} />)}
    {[{ pairs: bp, visible: back }, { pairs: tp, visible: top }].map(({ pairs, visible }, j) => <g key={j} opacity={visible}>
      {pairs.flat().map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} fill={C.bg} stroke={C.ink} strokeWidth={2} />)}
      <polyline points={polyline(lacePoints(pairs))} fill="none" stroke={C.orange} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - thread} />
    </g>)}
    <path d="M-65 150 Q-65 230 -15 250 M65 -180 Q88 -120 70 -55" fill="none" stroke={C.bg2} strokeWidth={8} strokeDasharray="8 10" opacity={wear} />
    {trace > 0 ? <circle cx={dot.x} cy={dot.y} r={11} fill={C.ink} stroke={C.orange} strokeWidth={3} /> : null}
  </g>;
};

const Deposit: React.FC<{ t: number; x: number; y: number; w: number; h: number; detail?: boolean }> = ({ t, x, y, w, h, detail = false }) => {
  const k = detail ? on(t, Q.dung) : 1;
  return <>
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        <rect width={w} height={h} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={3} />
        <path d={`M0 ${h * 0.38} Q${w / 2} ${-h * 0.32} ${w} ${h * 0.38}`} fill={C.grey} opacity={0.6} />
        <rect y={h * 0.43} width={w} height={h * 0.2} fill={C.khaki} opacity={k} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${(i + .5) * w / 14} ${h * .45} l-12 ${h * .14}`} stroke={C.bg2} strokeWidth={3} opacity={k * .6} />)}
        <path d={`M${w * .28} ${h * .8} Q${w * .3} ${h * .66} ${w * .52} ${h * .7} L${w * .73} ${h * .78} Q${w * .7} ${h * .88} ${w * .28} ${h * .8}Z`} fill={C.khaki} stroke={C.ink} strokeWidth={3} />
        <circle cx={w * (.22 + .56 * (detail ? progress(t, "preservation") : progress(t, "hook")))} cy={h * .95} r={6} fill={C.orange} />
      </g>
    </Svg>
    <Text text="նկարազարդում" x={x + w / 2} y={y + h + 25} w={w + 40} size={30} color={C.dim} />
  </>;
};

const Opening: React.FC<{ t: number; find: boolean }> = ({ t, find }) => <>
  <ShoePhoto x={find ? 120 : 160} y={335} w={find ? 340 : 440} h={650} move={progress(t, find ? "find" : "hook")} />
  {!find ? <Deposit t={t} x={660} y={480} w={280} h={250} /> : <div style={{ position: "absolute", left: 550, top: 390, width: 410, height: 460, overflow: "hidden", borderRadius: 24, opacity: on(t, Q.cave) }}>
    <Img src={staticFile("areni_shoe/cave.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "75% 60%", transform: `scale(${1 + .04 * progress(t, "find")})` }} />
  </div>}
  <Text text="Մոտ 5500 տարեկան" x={find ? 540 : 770} w={find ? 880 : 380} y={find ? 1035 : 880} size={find ? 34 : 42} color={C.orange} opacity={on(t, Q.age)} />
  <Text text={find ? "ամենահին պահպանված կաշվե կոշիկ" : "կապիչներն էլ կան"} y={find ? 305 : 1030} size={34} opacity={on(t, find ? Q.leather : Q.laces)} />
  <Text text="Արենի-1 · Վայոց ձոր" x={755} w={410} y={910} size={32} opacity={find ? on(t, Q.cave) : 0} />
  <Svg opacity={find ? on(t, Q.shape) : 0}><path d="M250 650 Q300 700 250 750" stroke={C.orange} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - on(t, Q.piece)} /></Svg>
</>;

const Construction: React.FC<{ t: number }> = ({ t }) => {
  const fold = ramp(t, Q.fold, Math.max(.5, Q.sole - Q.fold), easeInOut);
  const thread = ramp(t, Q.thread, Math.max(.5, Q.sole - Q.thread), easeInOut);
  const trace = ramp(t, Q.trace, Math.max(.2, S.slotEnd("construction", 0) - Q.trace), easeInOut);
  return <>
    <Text text="վերակազմություն" x={755} w={460} y={310} size={32} color={C.dim} />
    <ShoePhoto x={100} y={380} w={345} h={620} move={progress(t, "construction")} />
    <Svg>
      <Wrap x={750} y={660} scale={.9} fold={fold} back={on(t, Q.four)} top={on(t, Q.fifteen)} thread={thread} trace={trace} foot={on(t, Q.right)} wear={on(t, Q.wear)} />
      <path d="M950 405 V920 M935 405 H965 M935 920 H965" stroke={C.ink} strokeWidth={3} opacity={on(t, Q.length)} fill="none" />
      <text x={990} y={665} transform="rotate(-90 990 665)" textAnchor="middle" fontFamily={FONT} fontSize={34} fontWeight={800} fill={C.orange} opacity={on(t, Q.length)}>{String(LENGTH_CM).replace(".", ",")} սմ</text>
      <path d="M615 930 Q750 960 885 930" stroke={C.orange} strokeWidth={4} fill="none" opacity={on(t, Q.sole)} />
      <circle cx={lerp(610, 900, ramp(t, Q.holes, Math.max(.3, Q.thread - Q.holes), easeInOut))} cy={355} r={7} fill={C.orange} />
    </Svg>
    <Text text={`վերևում՝ ${TOP_PAIRS} զույգ անցք`} x={750} w={460} y={365} size={30} opacity={on(t, Q.fifteen)} />
    <Text text={`հետևում՝ ${BACK_PAIRS} զույգ անցք`} x={750} w={460} y={985} size={30} opacity={on(t, Q.four)} />
    <Text text="աջ ոտքի կոշիկ" x={270} w={350} y={330} size={32} opacity={on(t, Q.right)} />
    <Text text={`մոտ ${EU_SIZE} չափս`} x={750} w={460} y={1045} size={34} color={C.orange} opacity={on(t, Q.size)} />
  </>;
};

const FootwearIcon: React.FC<{ x: number; y: number; fibre?: boolean; opacity: number }> = ({ x, y, fibre = false, opacity }) => <g transform={`translate(${x} ${y})`} opacity={opacity}>
  <path d="M-130 30 Q-130 -15 -55 -35 L30 -10 Q110 -8 130 30 Q40 70 -130 30Z" fill={C.panel} stroke={C.khaki} strokeWidth={6} />
  {fibre ? Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-100 + i * 25} 12 l30 30`} stroke={C.khaki} strokeWidth={3} />) : <path d="M-90 15 L-70 -85 Q-10 -110 10 -20 L85 15" stroke={C.dim} strokeWidth={5} fill="none" />}
  {fibre ? <path d="M-70 25 L-25 -50 L50 30 M-25 -50 L95 -5" stroke={C.orange} strokeWidth={5} fill="none" /> : null}
</g>;

const Dating: React.FC<{ t: number }> = ({ t }) => {
  const dateX = (bce: number) => 180 + (ARENI_BCE[0] - bce) / (ARENI_BCE[0] - OTZI_BCE[1]) * 720;
  return <>
    <ShoePhoto x={140} y={325} w={280} h={410} move={progress(t, "dating_comparison")} />
    <Svg>
      <FootwearIcon x={790} y={570} opacity={on(t, Q.compare)} />
      {Array.from({ length: 3 }, (_, i) => <circle key={i} cx={490 + i * 45} cy={410} r={12} fill={C.orange} opacity={on(t, Q.three + i * .15)} />)}
      <path d="M160 1030 H920 M900 1015 L920 1030 L900 1045" stroke={C.dim} strokeWidth={4} fill="none" />
      {[ARENI_BCE, OTZI_BCE].map((range, i) => <g key={i} opacity={on(t, i ? Q.compare : Q.interval)}>
        <path d={`M${dateX(range[0])} ${i ? 935 : 835} H${dateX(range[1])}`} stroke={i ? C.blue : C.orange} strokeWidth={18} strokeLinecap="round" />
        {range.map((date) => <circle key={date} cx={dateX(date)} cy={i ? 935 : 835} r={11} fill={i ? C.blue : C.orange} />)}
      </g>)}
      <circle cx={lerp(180, 900, progress(t, "dating_comparison"))} cy={1030} r={9} fill={C.ink} />
    </Svg>
    <Text text="3 չափում" y={460} size={34} opacity={on(t, Q.three)} />
    <Text text="Արենիի կոշիկ" x={290} w={350} y={770} size={32} />
    <Text text="Էցի · նկարազարդում" x={790} w={390} y={700} size={30} color={C.dim} opacity={on(t, Q.compare)} />
    <Text text={`մ.թ.ա. ${ARENI_BCE.join("-")}`} x={(dateX(ARENI_BCE[0]) + dateX(ARENI_BCE[1])) / 2} w={430} y={885} size={30} color={C.orange} opacity={on(t, Q.interval)} />
    <Text text={`մոտ մ.թ.ա. ${OTZI_BCE.join("-")}`} x={(dateX(OTZI_BCE[0]) + dateX(OTZI_BCE[1])) / 2} w={480} y={985} size={30} color={C.blue} opacity={on(t, Q.compare)} />
    <Text text="ավելի հին" x={290} w={350} y={300} size={38} color={C.orange} opacity={on(t, Q.older)} />
  </>;
};

const Doubt: React.FC<{ t: number }> = ({ t }) => <>
  <ShoePhoto x={130} y={360} w={370} h={650} move={progress(t, "doubt")} />
  <Text text={<>Ամենահին հայտնի պահպանված <span style={{ borderBottom: `4px solid ${t >= Q.category ? C.orange : C.panel}` }}>կաշվե</span> կոշիկ</>} y={295} size={34} />
  <Svg>
    <FootwearIcon x={780} y={650} fibre opacity={on(t, Q.sandals) * (1 - on(t, Q.known))} />
    <path d="M650 840 H910 M650 840 l30 -20 M650 840 l30 20" stroke={C.dim} strokeWidth={4} fill="none" opacity={on(t, Q.invention) * (1 - on(t, Q.known))} />
    <circle cx={lerp(170, 470, progress(t, "doubt"))} cy={1040} r={9} fill={C.orange} />
  </Svg>
  <Text text="նկարազարդում" x={780} w={380} y={750} size={30} color={C.dim} opacity={on(t, Q.sandals) * (1 - on(t, Q.known))} />
  <Text text="պահպանվել է" x={780} w={380} y={880} size={40} color={C.orange} opacity={on(t, Q.known)} />
</>;

const Preservation: React.FC<{ t: number }> = ({ t }) => <>
  <Deposit t={t} x={140} y={430} w={800} h={460} detail />
  <Text text="զով" x={270} w={250} y={350} color={C.blue} opacity={on(t, Q.cool)} />
  <Text text="չոր" x={540} w={250} y={350} color={C.orange} opacity={on(t, Q.dry)} />
  <Text text="կայուն" x={810} w={250} y={350} opacity={on(t, Q.stable)} />
  <Text text="ոչխարի գոմաղբի հաստ շերտ" y={1030} size={32} opacity={on(t, Q.dung)} />
  <Svg opacity={on(t, Q.together)}><path d="M270 390 Q540 410 810 390 M540 405 V430" fill="none" stroke={C.orange} strokeWidth={4} /></Svg>
</>;

const Grass: React.FC<{ t: number }> = ({ t }) => <>
  <ShoePhoto x={110} y={330} w={300} h={560} move={progress(t, "grass")} />
  <Svg>
    <Wrap x={730} y={605} scale={.72} fold={1} back={1} top={1} thread={.25} foot={0} grass={on(t, Q.grass)} />
    <g opacity={on(t, Q.warm)}>{[535, 570, 605].map((x) => <path key={x} d={`M${x} 940 q-20 -20 0 -40 q20 -20 0 -40`} fill="none" stroke={C.orange} strokeWidth={4} />)}</g>
    <path d="M810 905 Q860 865 910 905 L910 940 H810Z" stroke={C.blue} strokeWidth={4} fill="none" opacity={on(t, Q.keepShape)} />
    <circle cx={lerp(590, 925, progress(t, "grass"))} cy={1050} r={9} fill={C.dim} />
  </Svg>
  <Text text="նկարազարդում" x={730} w={450} y={300} size={30} color={C.dim} />
  <Text text="տաք պահել՝ ենթադրություն" x={570} w={290} y={990} size={30} opacity={on(t, Q.warm)} />
  <Text text="ձևը պահել՝ ենթադրություն" x={860} w={270} y={990} size={30} opacity={on(t, Q.keepShape)} />
</>;

export const AreniShoe: React.FC = () => {
  const t = Math.min(useT(), S.beat("closing").end);
  const beat = S.beats.find((b, i) => t >= b.start && (i === S.beats.length - 1 || t < S.beats[i + 1].start)) ?? S.beats[0];
  const sources: Record<string, string> = {
    hook: "Պինհասի և համահեղինակներ, 2010 · UCLA, 2010",
    find: "Հայաստանի պատմության թանգարան · հայտնաբերում՝ 2008 · Պինհասի և համահեղինակներ, 2010",
    construction: "Պինհասի և համահեղինակներ, 2010",
    dating_comparison: "Պինհասի և համահեղինակներ, 2010 · աղյուսակ 2 և քննարկում · Էցի՝ մոտ մ.թ.ա. 3365-3118",
    doubt: "Պինհասի և համահեղինակներ, 2010 · Guinness World Records",
    preservation: "UCLA · հետազոտողների հաղորդագրություն, 2010",
    grass: "Պինհասի և համահեղինակներ, 2010 · UCLA, 2010",
    closing: "Հայաստանի պատմության թանգարան · հավաքածուի պաշտոնական կատալոգ",
  };
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    <Backdrop>
      <Text text={sources[beat.key]} y={155} size={30} color={C.dim} />
      {beat.key === "hook" || beat.key === "find" ? <Opening t={t} find={beat.key === "find"} /> : beat.key === "construction" ? <Construction t={t} /> : beat.key === "dating_comparison" ? <Dating t={t} /> : beat.key === "doubt" ? <Doubt t={t} /> : beat.key === "preservation" ? <Preservation t={t} /> : beat.key === "grass" ? <Grass t={t} /> : <>
        <ShoePhoto x={330} y={325} w={420} h={650} move={progress(t, "closing")} />
        <Text text="Հայաստանի պատմության թանգարան" y={300} size={32} opacity={on(t, Q.museum)} />
        <Text text="Կոշիկը մնացել է," y={1010} size={40} color={C.orange} opacity={on(t, Q.remains)} />
        <Text text="տիրոջը չգիտենք" y={1060} size={40} opacity={on(t, Q.unknown)} />
      </>}
    </Backdrop>
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`areni_shoe/${S.audio}`)} />
  </AbsoluteFill>;
};
