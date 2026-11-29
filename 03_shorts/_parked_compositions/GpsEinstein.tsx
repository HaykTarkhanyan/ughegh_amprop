// Timing, not a predicted map-position error: rounded -7 + 45 = +38 microseconds/day.
// The 300 m panel is a SEPARATE light-propagation ruler, never multiplied by the clock drift.
// Receiver common-bias diagram keeps the position marker fixed; real-orbit corrections follow it.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/gps_einstein.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "gps_einstein", "portrait");
export const GPS_EINSTEIN_FPS = 30;
const TAIL_S = 1.2;
export const GPS_EINSTEIN_FRAMES = Math.ceil((S.duration + TAIL_S) * GPS_EINSTEIN_FPS);
const LIGHT_SPEED = 299_792_458;
const MICROSECOND_S = 1e-6;
const METRES_PER_MICROSECOND = Math.round(LIGHT_SPEED * MICROSECOND_S);
const MOTION_US = -7;
const GRAVITY_US = 45;
const NET_US = MOTION_US + GRAVITY_US;
const SATELLITES = 4;
const COORDINATES = 3;

const Q = {
  light: S.at("hook", "Լույսը՝"),
  metres: S.at("hook", "300"),
  millionth: S.at("hook", "միլիոնական"),
  phone: S.at("hook", "Հեռախոսիդ"),
  travel: S.at("travel_time", "Պատկերացրո՛ւ՝"),
  yerevan: S.at("travel_time", "Երևանում"),
  satellite: S.at("travel_time", "արբանյակը"),
  sent: S.at("travel_time", "ուղարկել,"),
  received: S.at("travel_time", "հասել։"),
  distance: S.at("travel_time", "հեռավորությունը։"),
  orbit: S.at("orbit", "Բայց"),
  earth: S.at("orbit", "Երկրի", 0),
  motion: S.at("orbit", "Շարժումն"),
  gravity: S.at("orbit", "ձգողության"),
  faster: S.at("orbit", "արագացնում"),
  opposing: S.at("orbit", "հակառակ"),
  showcase: S.at("clock_showcase", "Օրական"),
  seven: S.at("clock_showcase", "7"),
  fortyFive: S.at("clock_showcase", "45"),
  bigArrow: S.at("clock_showcase", "Մեծ"),
  combine: S.at("clock_showcase", "վերջում"),
  net: S.at("clock_showcase", "38"),
  timing: S.at("clock_showcase", "ազդանշանի"),
  receiver: S.at("receiver", "Հեռախոսի"),
  four: S.at("receiver", "4"),
  together: S.at("receiver", "միաժամանակ"),
  location: S.at("receiver", "տեղդ,"),
  clock: S.at("receiver", "շեղումը։"),
  both: S.at("receiver", "միայն"),
  doubt: S.at("doubt", "Ուրեմն"),
  no: S.at("doubt", "Ոչ։"),
  common: S.at("doubt", "ընդհանուր"),
  transfer: S.at("doubt", "անցնել"),
  insufficient: S.at("doubt", "որոշի։"),
  needed: S.at("doubt", "ուղղումները"),
  corrections: S.at("corrections", "Իրական"),
  periodic: S.at("corrections", "պարբերաբար"),
  rate: S.at("corrections", "տեմպը,"),
  changes: S.at("corrections", "փոփոխությունները։"),
  map: S.at("corrections", "Քարտեզի"),
  closing: S.at("closing", "Քարտեզում"),
  even: S.at("closing", "նույնիսկ"),
  done: S.at("closing", "հաշվում։"),
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1080} style={{ position:"absolute",left:0,top:0 }}>{children}</svg>
);
const Source: React.FC<{ text: string }> = ({ text }) => <Label text={text} x={520} y={130} size={30} color={C.dim} width={900} />;
const Status: React.FC<{ text: string; y?: number }> = ({ text,y=255 }) => <Tag text={text} x={520} y={y} size={32} color={C.dim} width={880} />;
const Clock: React.FC<{ x: number; y: number; r?: number; phase: number; color?: string }> = ({ x,y,r=48,phase,color=C.ink }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.bg2} stroke={color} strokeWidth={4} />
    {[0,1,2,3].map(i => <line key={i} x1={(r-10)*Math.cos(i*Math.PI/2)} y1={(r-10)*Math.sin(i*Math.PI/2)} x2={(r-4)*Math.cos(i*Math.PI/2)} y2={(r-4)*Math.sin(i*Math.PI/2)} stroke={C.dim} strokeWidth={3} />)}
    <path d={`M 0 0 L ${0.7*r*Math.sin(phase)} ${-0.7*r*Math.cos(phase)} M 0 0 L ${0.4*r*Math.sin(phase/12+1)} ${-0.4*r*Math.cos(phase/12+1)}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
    <circle r={5} fill={color} />
  </g>
);
const Satellite: React.FC<{ x: number; y: number; opacity?: number }> = ({ x,y,opacity=1 }) => (
  <g transform={`translate(${x} ${y}) rotate(-20)`} opacity={opacity}>
    <rect x={-20} y={-22} width={40} height={44} rx={5} fill={C.ink} />
    <path d="M -20 0 H -70 M 20 0 H 70" stroke={C.dim} strokeWidth={5} />
    <rect x={-85} y={-20} width={50} height={40} fill={C.blue} stroke={C.bg} strokeWidth={3} />
    <rect x={35} y={-20} width={50} height={40} fill={C.blue} stroke={C.bg} strokeWidth={3} />
    <path d="M 0 23 V 42 M -12 39 Q 0 51 12 39" fill="none" stroke={C.ink} strokeWidth={4} />
  </g>
);
const Pin: React.FC<{ x: number; y: number; color?: string }> = ({ x,y,color=C.orange }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 0 C -12 -20 -34 -37 -34 -61 A 34 34 0 1 1 34 -61 C 34 -37 12 -20 0 0 Z" fill={color} />
    <circle cy={-61} r={12} fill={C.bg} />
  </g>
);
const PhoneMap: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x,y,w=290,h=350 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={28} fill={C.bg2} stroke={C.dim} strokeWidth={5} />
    <rect x={x+18} y={y+35} width={w-36} height={h-65} rx={10} fill={C.panel} />
    {/* Generic street strokes, with no surveyed geography, building sizes, coordinates or accuracy circle. */}
    {[0,1,2].map(i => <path key={i} d={`M ${x+25} ${y+95+i*70} H ${x+w-25} M ${x+65+i*70} ${y+45} V ${y+h-35}`} stroke={C.grey} strokeWidth={4} />)}
    <Pin x={x+w/2} y={y+h*0.61} />
  </g>
);

const Ruler: React.FC<{ t: number; compact?: boolean }> = ({ t,compact=false }) => {
  const y=compact?945:640;
  const phase=((Math.max(0,t-Q.light)*0.65)%1);
  return <>
    <Svg>
      {compact ? <rect x={150} y={850} width={740} height={205} rx={20} fill={C.panel} stroke={C.grey} strokeWidth={2} /> : null}
      <path d={`M 205 ${y-16} V ${y+16} M 205 ${y} H 835 M 835 ${y-16} V ${y+16}`} stroke={C.ink} strokeWidth={4} fill="none" />
      <path d={`M 205 ${y-70} V ${y-90} H 835 V ${y-70}`} stroke={C.blue} strokeWidth={4} fill="none" />
      <circle cx={205+630*phase} cy={y} r={11} fill={C.orange} />
    </Svg>
    <Tag text="մեկ միկրովայրկյանում" x={520} y={y-57} size={compact?30:38} color={C.blue} />
    <Tag text={`մոտ ${METRES_PER_MICROSECOND} մ`} x={520} y={y+65} size={compact?34:60} color={C.orange} opacity={ramp(t,Q.metres,0.35)} />
  </>;
};

const Hook: React.FC<{ t: number }> = ({ t }) => <>
  <Source text="IS-GPS-200N, 2022 · հաշվարկ՝ լույսի արագությունից" />
  <Ruler t={t} />
  <Title text="վայրկյանի միլիոնական մասն է" on={ramp(t,Q.millionth,0.4)} y={850} size={42} />
  <Svg><g opacity={ramp(t,Q.phone,0.4)}><rect x={460} y={315} width={120} height={190} rx={18} fill={C.panel} stroke={C.dim} strokeWidth={4} /><Pin x={520} y={465} /></g></Svg>
</>;

const Travel: React.FC<{ t: number }> = ({ t }) => {
  const send = ramp(t,Q.sent,Math.max(0.1,Q.received-Q.sent),easeInOut);
  const receive = ramp(t,Q.received,0.7,easeInOut);
  const showSat = ramp(t,Q.satellite,0.4);
  return <>
    <Source text="Neil Ashby, 2003 · ժամանակի ու դիրքի համատեղ հաշվարկ" />
    <Status text="նկարազարդում" />
    <Svg>
      <PhoneMap x={365} y={620} w={310} h={380} />
      <Satellite x={520} y={365} opacity={showSat} />
      <Clock x={250} y={455} phase={t*0.6} color={C.blue} />
      <Clock x={790} y={760} phase={t*0.6+0.4} color={C.orange} />
      <path d="M 520 410 V 620" stroke={C.blue} strokeWidth={4} strokeDasharray="10 10" opacity={showSat} />
      <circle cx={520} cy={lerp(410,620,send)} r={11} fill={C.orange} opacity={send*(1-receive)} />
      <path d="M 300 455 Q 400 450 510 420" fill="none" stroke={C.blue} strokeWidth={3} opacity={send} />
      <path d="M 670 760 H 735" fill="none" stroke={C.orange} strokeWidth={3} opacity={receive} />
      <path d="M 610 425 H 650 V 610 H 610" fill="none" stroke={C.orange} strokeWidth={4} opacity={ramp(t,Q.distance,0.4)} />
    </Svg>
    <Tag text="Երևան" x={520} y={945} size={36} color={C.orange} opacity={ramp(t,Q.yerevan,0.35)} width={260} />
    <Tag text="ուղարկել" x={250} y={535} size={32} color={C.blue} width={250} opacity={send} />
    <Tag text="հասել" x={790} y={845} size={32} color={C.orange} width={200} opacity={receive} />
  </>;
};

const Orbit: React.FC<{ t: number }> = ({ t }) => {
  const a=(t-Q.orbit)*0.35-1.0;
  const sat={x:520+290*Math.cos(a),y:590+170*Math.sin(a)};
  return <>
    <Source text="Էյնշտեյնի հարաբերականության տեսություն · Neil Ashby, 2003 · NIST, 2025" />
    <Status text="նկարազարդում" />
    <Svg>
      <ellipse cx={520} cy={590} rx={290} ry={170} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="10 10" />
      <circle cx={520} cy={590} r={120} fill={C.panel} stroke={C.blue} strokeWidth={4} />
      <ellipse cx={520} cy={590} rx={45} ry={120} fill="none" stroke={C.blue} strokeWidth={2} />
      <ellipse cx={520} cy={590} rx={120} ry={40} fill="none" stroke={C.blue} strokeWidth={2} />
      <Satellite x={sat.x} y={sat.y} />
      {/* Gravity arrow still points toward Earth while the satellite is in orbit. */}
      <path d={`M ${sat.x} ${sat.y} L ${lerp(sat.x,520,0.35)} ${lerp(sat.y,590,0.35)}`} fill="none" stroke={C.orange} strokeWidth={4} opacity={ramp(t,Q.gravity,0.4)} />
      <Clock x={270} y={900} phase={t*0.6} color={C.ink} />
      <Clock x={770} y={900} phase={t*0.6} color={C.blue} />
      <path d="M 600 360 H 350 l 20 -12 m -20 12 l 20 12" fill="none" stroke={C.red} strokeWidth={5} opacity={ramp(t,Q.motion,0.45)} />
      <path d="M 350 1000 H 720 l -20 -12 m 20 12 l -20 12" fill="none" stroke={C.orange} strokeWidth={5} opacity={ramp(t,Q.faster,0.45)} />
    </Svg>
    <Tag text="Երկրի ժամացույց" x={270} y={825} width={350} size={30} opacity={ramp(t,Q.earth,0.4)} />
    <Tag text="արբանյակի ժամացույց" x={770} y={825} width={390} size={30} />
    <Tag text="Շարժում՝ դանդաղ" x={520} y={320} size={36} color={C.red} opacity={ramp(t,Q.motion,0.4)} />
    <Tag text="ձգողության տարբերություն՝ արագ" x={520} y={1050} size={32} color={C.orange} opacity={ramp(t,Q.faster,0.4)} />
    <Tag text="հակառակ են" x={520} y={925} width={250} size={32} opacity={ramp(t,Q.opposing,0.35)} />
  </>;
};

const Showcase: React.FC<{ t: number }> = ({ t }) => {
  const px=12; // identical linear scale for all three clock contributions
  const motion=ramp(t,Q.seven,0.8,easeInOut),gravity=ramp(t,Q.fortyFive,1.0,easeInOut);
  const combine=ramp(t,Q.combine,Math.max(0.6,Q.net-Q.combine),easeInOut);
  const net=ramp(t,Q.net,1.0,easeInOut);
  const mx=lerp(300+MOTION_US*px,300+NET_US*px,combine);
  const my=lerp(520,625,combine);
  const tracing=t>=Q.timing?((t-Q.timing)%4)/4:0;
  return <>
    <Source text="NIST, 2025 · կլորացված թվեր · չուղղված ժամացույց" />
    <Status text="կլորացված թվեր" y={240} />
    <Svg>
      {/* Identical symbolic hands: the microsecond difference is encoded by bars, never a fake hand jump. */}
      <Clock x={270} y={350} phase={t*0.6} />
      <Clock x={770} y={350} phase={t*0.6} color={C.blue} />
      <line x1={300} y1={480} x2={300} y2={785} stroke={C.grey} strokeWidth={3} />
      <rect x={300} y={611} width={GRAVITY_US*px*gravity} height={28} rx={8} fill={C.orange} />
      <rect x={mx} y={my-14} width={-MOTION_US*px*motion} height={28} rx={8} fill={C.red} />
      <path d={`M 300 750 H ${300+NET_US*px} l -18 -13 m 18 13 l -18 13`} fill="none" stroke={C.grey} strokeWidth={3} opacity={ramp(t,Q.bigArrow,0.4)} />
      {net>0 ? <path d={`M 300 750 H ${300+NET_US*px*net} l -18 -13 m 18 13 l -18 13`} fill="none" stroke={C.orange} strokeWidth={8} /> : null}
      <path d="M 330 670 Q 500 700 680 670" fill="none" stroke={C.dim} strokeWidth={3} opacity={combine} />
      {t>=Q.timing ? <circle cx={300+NET_US*px*tracing} cy={750} r={9} fill={C.ink} /> : null}
    </Svg>
    <Tag text="Երկրի ժամացույց" x={270} y={420} width={360} size={30} />
    <Tag text="չուղղված ժամացույց" x={770} y={420} width={400} size={30} color={C.blue} />
    <Tag text="շարժումից" x={520} y={480} size={32} color={C.red} opacity={motion} />
    <Tag text={String(MOTION_US)} x={lerp(155,800,combine)} y={lerp(520,675,combine)} width={150} size={44} color={C.red} opacity={motion} />
    <Tag text="ձգողության տարբերությունից" x={520} y={575} size={32} color={C.orange} opacity={gravity} />
    <Tag text={`+${GRAVITY_US}`} x={900} y={625} width={150} size={44} color={C.orange} opacity={gravity} />
    <Tag text={`+${NET_US}`} x={820} y={750} width={150} size={52} color={C.orange} opacity={net} />
    <Tag text="միկրովայրկյան / օր" x={520} y={805} size={32} />
    <Ruler t={t} compact />
  </>;
};

const SAT_POS = [{x:175,y:425},{x:405,y:395},{x:635,y:395},{x:865,y:425}];
const Receiver: React.FC<{ t: number; doubt: boolean }> = ({ t,doubt }) => {
  const four=ramp(t,Q.four,0.5);
  const together=ramp(t,Q.together,0.6);
  const common=doubt?ramp(t,Q.common,0.5):0;
  const transfer=doubt?ramp(t,Q.transfer,1.5,easeInOut):0;
  const run=((Math.max(0,t-Q.four)*0.42)%1);
  return <>
    <Source text={doubt?"Pratap Misra, 2023 · ընդհանուր սխալի պարզեցված դեպք · Neil Ashby, 2003":"Neil Ashby, 2003 · հիմնական հաշվարկ"} />
    {doubt ? <Title text="Ժամացույցի սխալը ≠ տեղիդ սխալի պատրաստի չափ" on={ramp(t,Q.no,0.4)} y={235} size={36} /> : <Status text="հիմնական հաշվարկ" />}
    <Svg>
      {SAT_POS.slice(0,SATELLITES).map((p,i) => <g key={i}>
        <Satellite x={p.x} y={p.y} opacity={0.35+0.65*four} />
        <path d={`M ${p.x} ${p.y+45} L 520 615`} stroke={C.blue} strokeWidth={3} strokeDasharray="9 9" fill="none" opacity={four} />
        <circle cx={lerp(p.x,520,run)} cy={lerp(p.y+45,615,run)} r={7} fill={C.blue} opacity={four} />
        <rect x={lerp(p.x,755,transfer)-9} y={lerp(p.y+85,845,transfer)-9} width={18} height={18} rx={3} fill={C.orange} opacity={common} />
      </g>)}
      <path d="M 520 615 L 300 700 M 520 615 L 755 740" fill="none" stroke={C.ink} strokeWidth={4} opacity={together} />
      <circle cx={520} cy={615} r={15} fill={C.ink} opacity={together} />
      <g opacity={together}>
        {/* These exact map/marker coordinates are reused for the whole common-bias demonstration. */}
        <PhoneMap x={170} y={705} w={260} h={285} />
        <Clock x={755} y={845} r={70} phase={t*0.5+transfer*0.75} color={C.orange} />
        {Array.from({length:COORDINATES},(_,i)=><rect key={i} x={185+i*80} y={1010} width={65} height={38} rx={5} fill={C.panel} stroke={C.blue} strokeWidth={2} />)}
      </g>
      <path d="M 675 940 Q 755 980 835 940" fill="none" stroke={C.orange} strokeWidth={4} opacity={transfer} />
    </Svg>
    <Tag text={`${SATELLITES} արբանյակ`} x={520} y={500} size={40} color={C.blue} opacity={four} />
    <Tag text="Երևան" x={300} y={945} width={200} size={32} color={C.orange} opacity={ramp(t,Q.location,0.4)} />
    <Tag text={`տեղիդ ${COORDINATES} կոորդինատ`} x={300} y={670} width={390} size={32} opacity={ramp(t,Q.location,0.4)} />
    <Tag text="ժամացույցիդ շեղում" x={755} y={710} width={370} size={32} color={C.orange} opacity={ramp(t,Q.clock,0.4)} />
    {!doubt ? <Tag text="թե՛ տեղդ, թե՛ այդ ժամացույցի շեղումը" x={520} y={565} size={30} opacity={ramp(t,Q.both,0.4)} /> : <>
      <Tag text="ընդհանուր սխալի պարզեցված դեպք" x={520} y={565} size={30} color={C.orange} opacity={common} />
      <Tag text="միայն այդ թվով չես որոշի" x={520} y={1085} size={32} color={C.dim} opacity={ramp(t,Q.insufficient,0.4)*(1-ramp(t,Q.needed,0.4))} />
    </>}
  </>;
};

const Corrections: React.FC<{ t: number }> = ({ t }) => {
  const a=(t-Q.corrections)*0.42;
  const p={x:520+270*Math.cos(a),y:545+255*Math.sin(a)};
  const periodic=ramp(t,Q.periodic,0.5);
  const rate=ramp(t,Q.rate,0.5);
  const changes=ramp(t,Q.changes,0.5);
  const periodicPath=Array.from({length:61},(_,i)=>`${i?"L":"M"} ${650+i*4} ${930-25*Math.sin(i/60*Math.PI*4+a)}`).join(" ");
  return <>
    <Source text="IS-GPS-200N, 2022 · ESA Navipedia, 2011 · ուղեծրի պարբերական ուղղում" />
    <Status text="նկարազարդում" />
    <Svg>
      <ellipse cx={520} cy={545} rx={270} ry={255} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="9 9" />
      <circle cx={520-Math.sqrt(270**2-255**2)} cy={545} r={75} fill={C.panel} stroke={C.blue} strokeWidth={4} />
      <Satellite x={p.x} y={p.y} />
      <Clock x={520} y={555} phase={t*0.5} r={48} color={C.orange} />
      <path d={`M ${p.x} ${p.y} L 520 555`} fill="none" stroke={C.orange} strokeWidth={3} opacity={periodic} />
      <line x1={160} y1={930} x2={405} y2={930} stroke={C.blue} strokeWidth={5} opacity={rate} />
      <path d={periodicPath} fill="none" stroke={C.orange} strokeWidth={4} opacity={periodic} />
      <path d="M 290 960 L 490 1000 M 770 960 L 550 1000" fill="none" stroke={C.dim} strokeWidth={3} opacity={changes} />
      <Pin x={520} y={1050} />
    </Svg>
    <Tag text="ընդհանուր տեմպը" x={290} y={865} width={330} size={32} color={C.blue} opacity={rate} />
    <Tag text="պարբերաբար փոխվում են" x={770} y={865} width={380} size={30} color={C.orange} opacity={periodic} />
    <Tag text="Երևան" x={520} y={1085} width={180} size={30} opacity={ramp(t,Q.map,0.35)} />
  </>;
};

const Closing: React.FC<{ t: number }> = ({ t }) => <>
  <Status text="նկարազարդում" />
  <Svg>
    <PhoneMap x={355} y={535} w={330} h={430} />
    <Clock x={250} y={375} phase={t*0.5} color={C.ink} />
    <Clock x={790} y={375} phase={t*0.5} color={C.blue} />
    <Satellite x={790} y={475} />
    <path d="M 250 425 Q 255 550 350 640 M 790 520 Q 780 590 690 640" fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="9 9" />
  </Svg>
  <Tag text="Երևան" x={520} y={900} size={34} color={C.orange} width={240} />
  <Title text="Նույնիսկ ժամանակի տեմպն են հաշվում" on={ramp(t,Q.even,0.4)} y={1010} size={38} />
</>;

export const GpsEinstein: React.FC = () => {
  const now=useT();
  const t=Math.min(now,Math.min(S.beat("closing").end,Q.done+0.5));
  return <AbsoluteFill style={{background:C.bg,color:C.ink,fontFamily:FONT}}>
    <Backdrop glow={`${C.blue}12`}>
      {t<Q.travel?<Hook t={t}/>:t<Q.orbit?<Travel t={t}/>:t<Q.showcase?<Orbit t={t}/>:t<Q.receiver?<Showcase t={t}/>:t<Q.doubt?<Receiver t={t} doubt={false}/>:t<Q.corrections?<Receiver t={t} doubt/>:t<Q.closing?<Corrections t={t}/>:<Closing t={t}/>}
    </Backdrop>
    <PortraitCaptions pages={S.pages} end={S.duration+TAIL_S}/>
    <Audio src={staticFile(`gps_einstein/${S.audio}`)}/>
  </AbsoluteFill>;
};
