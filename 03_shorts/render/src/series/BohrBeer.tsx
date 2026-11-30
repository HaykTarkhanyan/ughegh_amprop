// Bohr's beer: preserve the real benefit; isolate the imaginary delivery mechanism.
// Original schematic drawings only. No shipment count, distance or architectural measurement is asserted.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/bohr_beer.json";
import { C, FONT, lerp, ramp } from "../theme";
import { Backdrop, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, useT } from "./parts";

const S = loadTimeline(TL, "bohr_beer", "portrait");
export const BOHRBEER_FPS = 30;
const TAIL = 1.2;
export const BOHRBEER_FRAMES = Math.ceil((S.duration + TAIL) * BOHRBEER_FPS);

// All semantic entrances use real spoken words. Sources and honesty tags are persistent context.
const K = {
  bohr: S.at("hook", "Բորի"), hookPipe: S.at("hook", "խողովակն"),
  atom: S.at("scientist", "Ատոմի"), medal: S.at("scientist", "Նոբելյան"), sponsor: S.at("scientist", "Գարեջրի"),
  home: S.at("residence", "տանը"), will: S.at("residence", "կտակով"), science: S.at("residence", "գիտությամբ"),
  books: S.at("residence", "գրականությամբ"), art: S.at("residence", "արվեստով"), lifetime: S.at("residence", "ցմահ"), deed: S.at("residence", "սեփականությունը"),
  archive: S.at("benefit", "արխիվի"), free: S.at("benefit", "անվճար"), bottles: S.at("benefit", "շշերով"), crates: S.at("benefit", "արկղերով"),
  kegs: S.at("benefit", "տակառներով"), delivery: S.at("benefit", "առաքում"),
  supposedly: S.at("legend", "Իբր"), pipe: S.at("legend", "խողովակ"), deny: S.at("legend", "հերքում"), real: S.at("legend", "իրական"),
  unchangedHome: S.at("compare", "Տունը"), unchangedBeer: S.at("compare", "անվճար"),
  compareCrates: S.at("compare", "արկղերի"), comparePipe: S.at("compare", "խողովակ"), tap: S.at("compare", "ծորակից"),
  foundation: S.at("limits", "հիմնադրամն"), statement: S.at("limits", "տնօրենի", 0), ledger: S.at("limits", "մատյան"), known: S.at("limits", "Սա"),
  outlets: S.at("retelling", "լրատվամիջոցներ"), genius: S.at("retelling", "Հանճար"), reward: S.at("retelling", "պարգև"),
  perhaps: S.at("retelling", "Գուցե"), repeat: S.at("retelling", "կրկնող"), independent: S.at("retelling", "անկախ"),
  friend: S.at("yerevan", "ընկերդ"), stop: S.at("yerevan", "կանգ"), document: S.at("yerevan", "փաստաթղթով"),
  told: S.at("yerevan", "պատմածը"), wish: S.at("yerevan", "ուզում"),
  ask: S.at("close", "հարցրու"), where: S.at("close", "որտեղի՞ց"), know: S.at("close", "գիտենք"), this: S.at("close", "այս"), detail: S.at("close", "մանրուքը"),
};
const on = (t: number, cue: number) => ramp(t, cue, .35);
const stroke = { stroke: C.ink, strokeWidth: 3.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Bottle: React.FC<{ x?: number; y?: number; k?: number; t: number; color?: string }> = ({ x = 0, y = 0, k = 1, t, color = C.orange }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-12 -92 L12 -92 L12 -61 Q12 -49 27 -36 L27 58 Q27 68 17 68 L-17 68 Q-27 68 -27 58 L-27 -36 Q-12 -49 -12 -61 Z" fill={C.panel} stroke={color} strokeWidth="4" />
    <path d="M-21 -10 L21 -10 L21 55 Q21 61 15 61 L-15 61 Q-21 61 -21 55 Z" fill={color} opacity=".55" />
    <rect x="-28" y="-1" width="56" height="38" rx="4" fill={C.ink} />
    <path d="M-14 17 H14 M-9 24 H9" stroke={C.bg} strokeWidth="3" />
    <rect x="-14" y="-98" width="28" height="9" rx="3" fill={color} />
    {[0, 1, 2].map(i => <circle key={i} cx={-12 + i * 12} cy={48 - ((t * 13 + i * 17) % 50)} r="2.5" fill={C.ink} opacity=".55" />)}
  </g>
);
const Crate: React.FC<{ x: number; y: number; t: number; k?: number }> = ({ x, y, t, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[-35, 0, 35].map((v, i) => <Bottle key={v} x={v} y={-20} k={.48} t={t + i} />)}
    <rect x="-68" y="-25" width="136" height="85" rx="7" fill={C.panel} stroke={C.orange} strokeWidth="4" />
    <path d="M-68 1 H68 M-68 33 H68 M-35 -22 V58 M35 -22 V58" stroke={C.orange} strokeWidth="3" opacity=".6" />
    <rect x="-22" y="4" width="44" height="14" rx="5" fill={C.bg} />
  </g>
);
const Keg: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-36 -60 Q-62 0 -36 66 H36 Q62 0 36 -60 Z" fill={C.panel} stroke={C.orange} strokeWidth="4" />
    <path d="M-42 -38 H42 M-48 38 H48 M-20 -58 Q-30 0 -20 64 M20 -58 Q30 0 20 64" stroke={C.orange} strokeWidth="4" opacity=".65" />
    <circle cx="0" cy="1" r="10" fill={C.orange} />
  </g>
);
const Brewery: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-75 -40 V-130 H-45 V-35 M-20 -35 V-105 H10 V-35" fill={C.panel} stroke={C.ink} strokeWidth="4" />
    <path d="M-110 100 V-40 L-50 -73 V-40 L10 -73 V-40 L70 -73 V100 Z" fill={C.panel} stroke={C.ink} strokeWidth="4" />
    {[-70, -5, 58].map(x => <rect key={x} x={x - 12} y="-10" width="24" height="36" rx="2" fill={C.orange} opacity=".7" />)}
    <path d="M-110 61 H70 M-43 100 V50 H3 V100" fill="none" stroke={C.ink} strokeWidth="3" />
  </g>
);
const Villa: React.FC<{ x: number; y: number; k?: number; lit?: number }> = ({ x, y, k = 1, lit = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-118 -37 L0 -115 L118 -37 Z" fill={C.panel} stroke={C.ink} strokeWidth="4" />
    <path d="M-98 -35 H98 V104 H-98 Z" fill={C.panel} stroke={lit ? C.orange : C.ink} strokeWidth="4" />
    {[-60, 60].map(x => <g key={x}><rect x={x - 18} y="-6" width="36" height="42" rx="14" fill={C.orange} opacity={.3 + .6 * lit} /><path d={`M${x} -6 V36 M${x - 18} 14 H${x + 18}`} stroke={C.bg} strokeWidth="3" /></g>)}
    <path d="M-21 104 V43 Q0 16 21 43 V104" fill={C.bg} stroke={C.ink} strokeWidth="3" />
    <path d="M-112 111 H112 M-125 124 H125 M-85 -35 V98 M85 -35 V98" {...stroke} />
    <circle cx="0" cy="-50" r="14" fill="none" stroke={C.orange} strokeWidth="3" />
  </g>
);
const Portrait: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r="149" fill={C.panel} stroke={C.grey} strokeWidth="2" />
    <path d="M-116 132 Q-100 62 -44 58 H42 Q103 69 117 132" fill={C.grey} stroke={C.ink} strokeWidth="3" />
    <path d="M-37 47 L-29 91 L0 120 L31 88 L38 46" fill={C.panel} stroke={C.ink} strokeWidth="3" />
    <path d="M-10 91 L0 83 L12 91 L6 124 H-6 Z" fill={C.orange} />
    <path d="M-67 -50 Q-87 -106 -38 -128 Q27 -151 70 -105 L73 -37 L60 -37 Q68 16 37 52 Q7 80 -24 54 Q-62 20 -65 -25" fill={C.ink} stroke={C.ink} strokeWidth="3" />
    <path d="M-62 -54 Q-60 -106 -15 -105 Q21 -100 62 -67 L66 -34 Q56 -30 53 -5 Q49 34 18 49 Q-14 54 -38 21 Q-52 2 -51 -22" fill={C.dim} stroke={C.ink} strokeWidth="3" />
    <path d="M-47 -40 Q-27 -50 -12 -36 M12 -37 Q34 -47 51 -31 M-2 -31 L-10 3 L6 9 M-20 23 Q2 34 23 22" fill="none" stroke={C.bg} strokeWidth="4" />
    <circle cx="-28" cy="-32" r="4" fill={C.bg} /><circle cx="31" cy="-30" r="4" fill={C.bg} />
    <path d="M-65 -43 L-73 -14 L-60 -7 M67 -32 Q82 -21 64 -4" fill="none" stroke={C.ink} strokeWidth="5" />
  </g>
);
const Atom: React.FC<{ x: number; y: number; t: number; k?: number }> = ({ x, y, t, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[0, 60, 120].map(a => <ellipse key={a} rx="110" ry="39" transform={`rotate(${a})`} fill="none" stroke={C.dim} strokeWidth="3" />)}
    <circle r="14" fill={C.orange} />
    <g transform={`rotate(${t * 30})`}><circle cx="96" cy="20" r="8" fill={C.orange} /></g>
  </g>
);
const Doc: React.FC<{ x: number; y: number; color?: string; q?: boolean; k?: number; t?: number }> = ({ x, y, color = C.ink, q = false, k = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-66 -92 H34 L67 -57 V91 H-66 Z M34 -92 V-57 H67" fill={C.panel} stroke={color} strokeWidth="4" />
    {[-31, -8, 15, 38, 61].map((v, i) => <path key={v} d={`M-42 ${v} H${i % 2 ? 31 : 43}`} stroke={color} strokeWidth="4" opacity={.4 + .25 * Math.sin(t * 1.5 - i)} />)}
    {q && <text x="0" y="25" textAnchor="middle" fontFamily={FONT} fontSize="90" fontWeight="800" fill={C.orange}>?</text>}
  </g>
);
const Cross: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 43 }) => (
  <g transform={`translate(${x} ${y})`} opacity={p}><circle r={r + 18} fill={C.bg} stroke={C.red} strokeWidth="4" /><path d={`M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`} stroke={C.red} strokeWidth="8" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} /></g>
);
const Glass: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = C.orange }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-41 -60 H41 L32 60 H-32 Z M41 -37 H64 Q84 3 38 25" fill={C.panel} stroke={color} strokeWidth="4" /><path d="M-33 -22 H33 L28 52 H-28 Z" fill={color} opacity=".65" /><path d="M-31 -28 Q-15 -46 0 -29 Q15 -42 32 -29" fill="none" stroke={C.ink} strokeWidth="10" /></g>
);
const Magnifier: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><circle r="78" fill={C.bg} fillOpacity=".18" stroke={C.orange} strokeWidth="7" /><path d="M55 56 L117 118" stroke={C.orange} strokeWidth="20" strokeLinecap="round" /><path d="M-49 -17 Q-36 -51 -7 -53" fill="none" stroke={C.ink} strokeWidth="5" /></g>
);

const Frame: React.FC<{ source?: string; title?: React.ReactNode; titleOn?: number; children: React.ReactNode }> = ({ source, title, titleOn = 1, children }) => (
  <>
    {source && <div style={{ position: "absolute", left: 120, width: 768, top: 135, textAlign: "center", fontFamily: FONT, fontSize: 30, lineHeight: 1.25, color: C.dim, whiteSpace: "pre-line" }}>{source.replace(" · ", "\n")}</div>}
    <div style={{ position: "absolute", top: 240, left: 120, width: 768, fontFamily: FONT, fontSize: 46, fontWeight: 800, lineHeight: 1.2, textAlign: "center", color: C.ink, opacity: titleOn }}>{title}</div>
    <Label text="նկարազարդում" x={504} y={330} size={30} color={C.dim} width={768} />
    <AbsoluteFill style={{ transform: "translate(18px, 42px) scale(0.9)", transformOrigin: "top left" }}>{children}</AbsoluteFill>
  </>
);

// One shared scene, held across three beats: unchanged endpoints, changed delivery mechanism.
const Delivery: React.FC<{ t: number }> = ({ t }) => {
  const isLegend = t >= S.beat("legend").start;
  const isCompare = t >= S.beat("compare").start;
  const pipe = on(t, K.pipe);
  const denied = on(t, K.deny);
  const bottles = on(t, K.bottles), crates = on(t, K.crates), kegs = on(t, K.kegs);
  const magnify = on(t, K.compareCrates);
  const mx = lerp(410, 620, on(t, K.comparePipe));
  const my = lerp(555, 805, on(t, K.comparePipe));
  const title = isCompare ? "Ի՞նչը փոխվեց" : isLegend ? "Խողովակ՝ առասպել" : "Անվճար գարեջուր";
  const titleOn = isCompare ? 1 : isLegend ? on(t, K.pipe) : on(t, K.free);
  // The flow stops at the end of the compare pause's reveal, rather than snapping at a scene boundary.
  const dot = (t * .20) % 1;
  return <Frame source={isCompare ? undefined : "Քրիստիան Յոաս · ՎայնՓեյր, 2020"} title={title} titleOn={titleOn}>
    <svg width="1080" height="1055" style={{ position: "absolute", top: 0 }}>
      <path d="M130 650 H950" stroke={C.grey} strokeWidth="2" opacity=".25" />
      <Brewery x={230} y={530} k={.86} /><Villa x={850} y={530} k={.88} lit={isCompare ? on(t, K.unchangedHome) : on(t, K.real)} />
      <g opacity={bottles}><path d="M335 535 H735" fill="none" stroke={C.orange} strokeWidth="3" strokeDasharray="6 13" strokeDashoffset={-t * 23} />
        <path d="M720 525 L738 535 L720 545" fill="none" stroke={C.orange} strokeWidth="4" />
        <circle cx={lerp(350, 716, dot)} cy="535" r="6" fill={C.orange} />
        <Bottle x={400} y={500} t={t} k={.57} />
      </g>
      <g opacity={crates}><Crate x={532} y={510} t={t} k={.78} /></g>
      <g opacity={kegs}><Keg x={665} y={505} k={.62} /></g>
      <g opacity={on(t, K.supposedly)}>
        <path d="M290 600 H350 V826 H730 V600 H764" fill="none" stroke={C.red} strokeWidth="14" strokeLinejoin="round" strokeDasharray="15 12" opacity={pipe * .75} />
        <g opacity={isCompare ? on(t, K.tap) : 0}><path d="M730 826 H815 V754 H874 V782" fill="none" stroke={C.red} strokeWidth="13" strokeLinejoin="round" />
          <path d="M842 742 V765 M824 742 H860" stroke={C.red} strokeWidth="8" strokeLinecap="round" />
        </g>
        {!isCompare && <Cross x={540} y={826} p={denied} r={32} />}
      </g>
      <g opacity={on(t, K.archive) * (1 - bottles)}><Doc x={540} y={522} k={.72} t={t} /></g>
      {isCompare && <>
        <g opacity={magnify}><Magnifier x={mx} y={my} k={.84} /></g>
        <g opacity={on(t, K.tap)}><Glass x={867} y={968} color={C.red} /><path d="M873 783 V886" stroke={C.red} strokeWidth="5" strokeDasharray="9 11" strokeDashoffset={-t * 15} /></g>
        <g opacity={on(t, K.unchangedBeer)}><circle cx="533" cy="502" r="95" fill="none" stroke={C.orange} strokeWidth="3" opacity=".4" /></g>
      </>}
    </svg>
    <Tag text="գործարան" x={230} y={686} size={34} width={250} />
    <Tag text="տուն" x={850} y={686} size={34} width={220} />
    <Tag text="առաքում" x={540} y={640} size={36} color={C.orange} opacity={on(t, K.delivery)} />
    <Tag text="առասպել" x={540} y={927} size={38} color={C.red} opacity={on(t, K.supposedly)} />
  </Frame>;
};

const Opening: React.FC<{ t: number }> = ({ t }) => <Frame title="Գարեջուր՝ գիտության համա՞ր" titleOn={ramp(t, 0, .4)}>
  <svg width="1080" height="1050" style={{ position: "absolute", top: 0 }}>
    <circle cx="540" cy="650" r="272" fill={C.panel} opacity=".5" />
    <Bottle x={330} y={640} k={1.7} t={t} />
    <g opacity={on(t, K.bohr)}><Portrait x={700} y={610} k={.95} /></g>
    <g opacity={on(t, K.hookPipe)}><path d="M310 840 H765" stroke={C.red} strokeWidth="14" strokeDasharray="15 13" /><Cross x={540} y={840} r={30} p={on(t, K.hookPipe + .35)} /></g>
  </svg>
  <Tag text="առասպել" x={540} y={963} size={40} color={C.red} opacity={on(t, K.hookPipe)} />
</Frame>;

const Scientist: React.FC<{ t: number }> = ({ t }) => <Frame source="Նոբելյան մրցանակ՝ 1922 · Բորի դասախոսությունը">
  <svg width="1080" height="1040" style={{ position: "absolute", top: 0 }}>
    <Portrait x={365} y={600} />
    <g opacity={on(t, K.atom)}><Atom x={745} y={550} t={t} k={.9} /></g>
    <g opacity={on(t, K.medal)} transform="translate(720 825)"><path d="M-45 -115 L-10 0 H10 L50 -115" fill={C.red} /><circle r="66" fill={C.orange} /><circle r="51" fill="none" stroke={C.bg} strokeWidth="3" /><path d="M-20 14 Q-29 -14 -7 -30 Q9 -40 19 -24 L16 9 L-1 22 V35 H-22" fill={C.bg} /></g>
    <g opacity={on(t, K.sponsor)}><Brewery x={337} y={892} k={.6} /><path d="M415 878 Q520 775 604 820" fill="none" stroke={C.orange} strokeWidth="4" strokeDasharray="7 12" strokeDashoffset={-t * 20} /></g>
  </svg>
  <Tag text="Նիլս Բոր" x={365} y={793} size={44} width={370} />
</Frame>;

const Residence: React.FC<{ t: number }> = ({ t }) => <Frame source="Ֆին Օսերուդ · Կարլսբերգ հիմնադրամ, 2016" title="Ցմահ ապրելու իրավունք" titleOn={on(t, K.lifetime)}>
  <svg width="1080" height="1070" style={{ position: "absolute", top: 0 }}>
    <g opacity={on(t, K.home)}><Villa x={715} y={570} k={1.25} lit={on(t, K.home)} /></g>
    <g opacity={1 - on(t, K.will)}><Portrait x={295} y={570} k={.7} /></g>
    <g opacity={on(t, K.will)}><Doc x={295} y={570} t={t} /><path d="M385 570 H511" stroke={C.orange} strokeWidth="4" strokeDasharray="6 12" strokeDashoffset={-t * 20} /></g>
    <g opacity={on(t, K.science)}><Atom x={300} y={825} k={.5} t={t} /></g>
    <g opacity={on(t, K.books)} transform="translate(540 825)"><path d="M0 -39 Q-38 -61 -72 -39 V49 Q-38 27 0 49 Q38 27 72 49 V-39 Q38 -61 0 -39 Z M0 -39 V49" fill={C.panel} stroke={C.ink} strokeWidth="4" /><path d="M-58 -19 L-15 -10 M-58 1 L-15 10 M15 -10 L58 -19 M15 10 L58 1" stroke={C.orange} strokeWidth="3" /></g>
    <g opacity={on(t, K.art)} transform="translate(780 825)"><path d="M-40 50 L25 -52 L44 -42 L-21 60 Z" fill={C.ink} /><path d="M-40 50 Q-65 41 -65 74 Q-21 88 -21 60" fill={C.orange} /></g>
    <g opacity={on(t, K.lifetime)} transform="translate(540 1000)"><circle cx="-34" r="27" fill="none" stroke={C.orange} strokeWidth="9" /><path d="M-7 0 H70 V23 M38 0 V15" stroke={C.orange} strokeWidth="10" /></g>
    <g opacity={on(t, K.deed)}><Doc x={874} y={985} color={C.dim} k={.5} /><Cross x={874} y={985} r={18} p={on(t, K.deed)} /></g>
  </svg>
  <Tag text="կտակ" x={295} y={704} size={36} opacity={on(t, K.will)} width={230} />
</Frame>;

const Limits: React.FC<{ t: number }> = ({ t }) => <Frame source="Հիմնադրամի պատմություն · Յոասի բացատրություն" title="Ի՞նչ աղբյուր ունենք">
  <svg width="1080" height="1060" style={{ position: "absolute", top: 0 }}>
    <Villa x={310} y={529} k={.65} />
    <g opacity={on(t, K.foundation)}><Doc x={310} y={799} color={C.orange} k={1.02} t={t} /><path d="M310 630 V688" stroke={C.orange} strokeWidth="3" /></g>
    <g opacity={on(t, K.statement)}><Bottle x={735} y={548} k={.62} t={t} /><Doc x={735} y={799} t={t} /><path d="M735 630 V688" stroke={C.ink} strokeWidth="3" /></g>
    <g opacity={on(t, K.ledger) * (1 - on(t, K.known))}><Doc x={536} y={995} q k={.48} /></g>
  </svg>
  <Tag text="հիմնադրամ" x={310} y={929} size={34} width={350} color={C.orange} opacity={on(t, K.foundation)} />
  <Tag text="արխիվի տնօրեն" x={735} y={929} size={34} width={365} opacity={on(t, K.statement)} />
  <Tag text="չենք ստուգել" x={536} y={1070} size={34} color={C.dim} opacity={on(t, K.ledger) * (1 - on(t, K.known))} />
</Frame>;

const Articles: React.FC<{ t: number }> = ({ t }) => {
  const a = on(t, K.outlets), b = on(t, K.repeat), c = on(t, K.independent);
  return <Frame source="Ֆորբս, 2012 · Գարդիան, 2013" title="Կրկնելը դեռ հաստատել չէ" titleOn={b}>
    <svg width="1080" height="1070" style={{ position: "absolute", top: 0 }}>
      <g opacity={1 - a}>
        <path d="M400 535 V695 H680 V610" fill="none" stroke={C.red} strokeWidth="12" strokeDasharray="15 12" strokeDashoffset={-t * 12} />
      </g>
      <g opacity={a}>
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${275 + i * 255} ${550 + i * 105})`}>
          <rect x="-95" y="-100" width="190" height="245" rx="14" fill={C.panel} stroke={C.ink} strokeWidth="3" />
          <path d="M-68 -72 H53 M-68 86 H60 M-68 109 H27" stroke={C.dim} strokeWidth="5" />
          <path d="M-53 -20 V35 H47 V-10" fill="none" stroke={C.red} strokeWidth="9" strokeDasharray="12 7" />
        </g>)}
        <path d="M363 563 L433 591 M618 665 L688 694" fill="none" stroke={C.orange} strokeWidth="5" strokeDasharray="6 10" strokeDashoffset={-t * 22} />
      </g>
      <g opacity={on(t, K.genius)}><Portrait x={280} y={942} k={.3} /></g>
      <g opacity={on(t, K.reward)}><Glass x={540} y={958} /><path transform="translate(0 28)" d="M711 914 H793 V980 H711 Z M752 901 V981 M711 936 H793" fill={C.panel} stroke={C.orange} strokeWidth="4" /></g>
      <g opacity={c}><Magnifier x={783} y={769} k={.75} /><Doc x={783} y={769} q k={.34} /></g>
    </svg>
    <Tag text="առասպել" x={540} y={408} size={36} color={C.red} />
    <Tag text="Գուցե" x={540} y={1050} size={36} color={C.dim} opacity={on(t, K.perhaps) * (1 - c)} />
  </Frame>;
};

const Local: React.FC<{ t: number }> = ({ t }) => <Frame title="Մի պահ կանգ առ" titleOn={on(t, K.stop)}>
  <svg width="1080" height="1090" style={{ position: "absolute", top: 0 }}>
    <rect x="337" y="420" width="406" height="571" rx="43" fill={C.panel} stroke={C.ink} strokeWidth="5" />
    <path d="M480 448 H600 M503 961 H577" stroke={C.grey} strokeWidth="6" strokeLinecap="round" />
    <g opacity={on(t, K.friend)}><path d="M374 581 L427 529 L479 581 L540 515 L610 581 L677 548 L710 581 M374 586 H710 M389 606 V666 H694 V606 M432 606 V663 M480 606 V663 M532 606 V663 M585 606 V663 M642 606 V663" fill="none" stroke={C.orange} strokeWidth="3" />
      <rect x="375" y="732" width="330" height="162" rx="22" fill={C.bg} stroke={C.grey} strokeWidth="2" /><path d="M409 750 H671 M409 777 H621" stroke={C.dim} strokeWidth="5" /><path d="M429 817 H595 V846" stroke={C.red} strokeWidth="8" strokeDasharray="14 8" />
    </g>
    <g opacity={on(t, K.document)}><Doc x={227} y={802} color={C.orange} k={.55} t={t} /></g>
    <g opacity={on(t, K.told)}><path d="M802 710 H919 V785 H871 L838 813 V785 H802 Z" fill={C.panel} stroke={C.ink} strokeWidth="3" /></g>
    <g opacity={on(t, K.wish)}><Magnifier x={566} y={820} k={.7} /></g>
  </svg>
  <Tag text="օրինակ" x={540} y={394} size={34} color={C.dim} />
  <Tag text="Երևան" x={540} y={697} size={34} color={C.orange} opacity={on(t, K.friend)} width={300} />
</Frame>;

const Closing: React.FC<{ t: number }> = ({ t }) => {
  // Every animated value settles before the final pause and 1.2 s tail.
  const hold = Math.min(t, K.detail + .5);
  return <Frame>
    <svg width="1080" height="1090" style={{ position: "absolute", top: 0 }}>
      <Villa x={316} y={542} k={.72} lit={1} /><Bottle x={687} y={546} k={1.1} t={hold} />
      <path d="M290 776 H715 V856" stroke={C.red} strokeWidth="12" strokeDasharray="15 12" fill="none" />
      <Magnifier x={lerp(665, 540, on(t, K.ask))} y={803} />
      <Cross x={540} y={803} r={24} p={on(t, K.detail)} />
    </svg>
    <Tag text="առասպել" x={540} y={953} color={C.red} size={36} />
    <div style={{ position: "absolute", top: 170, left: 145, width: 790, fontFamily: FONT, fontSize: 46, fontWeight: 800, lineHeight: 1.25, color: C.ink, textAlign: "center" }}>
      <span style={{ opacity: on(t, K.where) }}>Որտեղի՞ց </span><span style={{ opacity: on(t, K.know) }}>գիտենք</span><br />
      <span style={{ opacity: on(t, K.this) }}>այս </span><span style={{ opacity: on(t, K.detail) }}>մանրուքը</span>
    </div>
  </Frame>;
};

export const BohrBeer: React.FC = () => {
  const t = useT();
  let scene: React.ReactNode;
  if (t < S.beat("scientist").start) scene = <Opening t={t} />;
  else if (t < S.beat("residence").start) scene = <Scientist t={t} />;
  else if (t < S.beat("benefit").start) scene = <Residence t={t} />;
  else if (t < S.beat("limits").start) scene = <Delivery t={t} />;
  else if (t < S.beat("retelling").start) scene = <Limits t={t} />;
  else if (t < S.beat("yerevan").start) scene = <Articles t={t} />;
  else if (t < S.beat("close").start) scene = <Local t={t} />;
  else scene = <Closing t={t} />;
  return <AbsoluteFill style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
    <Backdrop />
    {scene}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL} />
    <Audio src={staticFile(`bohr_beer/${S.audio}`)} />
  </AbsoluteFill>;
};
