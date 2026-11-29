// Chocolate: a tagged 1-D standing-field model, NOT an experiment performed for this video.
// Both field signs heat. The spatial envelope stays fixed as the electric field reverses.
// One extension carries a marked tolma piece through that same nonuniform spatial field.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/microwave.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, Title, useT } from "./parts";

const S = loadTimeline(TL, "microwave", "portrait");
export const MICROWAVE_FPS = 30;
const TAIL_S = 1.2;
export const MICROWAVE_FRAMES = Math.ceil((S.duration + TAIL_S) * MICROWAVE_FPS);
const LIGHT_SPEED = 299_792_458;
const FREQUENCY_HZ = 2.45e9;
const WAVELENGTH_CM = LIGHT_SPEED / FREQUENCY_HZ * 100;
const HALF_CM = WAVELENGTH_CM / 2;
const FULL_LABEL = Math.round(WAVELENGTH_CM);
const HALF_LABEL = Math.round(HALF_CM);
const OBSERVED_CM = 7.1; // Jefferson Lab's published demonstration, not ours
const hy = (x: number, places: number) => x.toFixed(places).replace(".", ",");

const Q = {
  chocolate: S.at("hook", "շոկոլադը"),
  patches: S.at("hook", "կետերով"),
  wave: S.at("hook", "ալիքը"),
  reflect: S.at("field", "անդրադառնում"),
  add: S.at("field", "գումարվում։"),
  electric: S.at("field", "էլեկտրական"),
  strong: S.at("field", "ուժեղ", 0),
  weak: S.at("field", "թույլ։"),
  heating: S.at("field", "տաքանում։"),
  spacing: S.at("spacing", "Հետևի՛ր"),
  half: S.at("spacing", "կես", 0),
  six: S.at("spacing", "6"),
  full: S.at("spacing", "ամբողջ"),
  twelve: S.at("spacing", "12"),
  trace: S.at("spacing", "Աչքով"),
  water: S.at("water", "Բայց"),
  field: S.at("water", "Փոփոխվող"),
  align: S.at("water", "շրջել։"),
  interact: S.at("water", "փոխազդում"),
  energy: S.at("water", "էներգիայի"),
  heat: S.at("water", "ջերմություն"),
  ions: S.at("water", "իոններն"),
  frequency: S.at("frequency", "Սովորական"),
  ghz: S.at("frequency", "2,45"),
  noResonance: S.at("frequency", "չէ։"),
  penetration: S.at("frequency", "ներթափանցել"),
  doubt: S.at("doubt", "Ուրեմն"),
  modelSix: S.at("doubt", "6"),
  no: S.at("doubt", "Ոչ։"),
  measured: S.at("doubt", "7,1"),
  complex: S.at("doubt", "բարդացնում"),
  uneven: S.at("doubt", "անհավասարությունը։"),
  plate: S.at("turntable", "Հիմա"),
  tolma: S.at("turntable", "տոլմա"),
  rotate: S.at("turntable", "պտտվում"),
  track: S.at("turntable", "Հետևի՛ր"),
  plateStrong: S.at("turntable", "ուժեղ"),
  plateWeak: S.at("turntable", "թույլ"),
  limits: S.at("turntable", "թեև"),
  closing: S.at("closing", "Ափսեդ"),
  same: S.at("closing", "նույն", 0),
  stop: S.at("closing", "չմնա։"),
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>
);
const Source: React.FC<{ text: string }> = ({ text }) => <Label text={text} x={520} y={130} size={30} color={C.dim} width={900} />;
const Status: React.FC<{ text: string }> = ({ text }) => <Tag text={text} x={520} y={265} size={32} color={C.dim} width={850} />;
const spatial = (x: number) => Math.cos(2 * Math.PI * (x - 220) / 600);
const strength = (x: number) => spatial(x) ** 2;
const Arrow: React.FC<{ x: number; y: number; dy: number; opacity?: number }> = ({ x, y, dy, opacity = 1 }) => {
  const sign = dy >= 0 ? 1 : -1;
  return <g opacity={opacity}><line x1={x} y1={y} x2={x} y2={y + dy} stroke={C.blue} strokeWidth={4} /><path d={`M ${x - 7} ${y + dy - sign * 10} L ${x} ${y + dy} L ${x + 7} ${y + dy - sign * 10}`} fill="none" stroke={C.blue} strokeWidth={4} /></g>;
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; color?: string; opacity?: number }> = ({ x1, x2, y, color = C.orange, opacity = 1 }) => (
  <path d={`M ${x1} ${y - 14} V ${y} H ${x2} V ${y - 14}`} fill="none" stroke={color} strokeWidth={4} opacity={opacity} />
);

const Chocolate: React.FC<{ t: number }> = ({ t }) => {
  const fieldBeat = t >= S.beat("field").start;
  const spacing = t >= Q.spacing;
  const phase = Math.sin((t - Q.electric) * 2.2); // explicitly slow explanatory motion, not GHz motion
  const fieldOn = fieldBeat ? ramp(t, Q.electric, 0.5) : 0.2 * ramp(t, Q.wave, 0.4);
  const heat = 0.35 + 0.55 * ramp(t, Q.patches, Math.max(1, Q.spacing - Q.patches), easeInOut);
  const trace = t >= Q.trace ? ((t - Q.trace) % 4) / 4 : 0;
  const wavePath = Array.from({ length: 121 }, (_, i) => {
    const x = 100 + 7 * i;
    return `${i ? "L" : "M"} ${x} ${500 - 90 * spatial(x) * phase}`;
  }).join(" ");
  return (
    <>
      <Source text={spacing ? "Jefferson Lab · NIST, 2022 · հաշվարկ՝ 2,45 գիգահերցի համար, օդում մոտավոր" : fieldBeat ? "Michael Vollmer, 2004 · Jefferson Lab" : "Jefferson Lab · շոկոլադի փորձ · Vollmer, 2004"} />
      <Status text="մոդելավորում · անշարժ շոկոլադ" />
      <Svg>
        <rect x={90} y={350} width={860} height={490} rx={26} fill={C.bg2} stroke={C.grey} strokeWidth={7} />
        <line x1={100} y1={500} x2={940} y2={500} stroke={C.grey} strokeWidth={2} />
        <path d={wavePath} fill="none" stroke={C.blue} strokeWidth={5} opacity={fieldOn} />
        {/* A visible reflected path, then counter-propagating packets sum into the stationary envelope. */}
        <g opacity={ramp(t, Q.reflect, 0.4)}>
          <path d="M 180 385 H 920 L 890 372 M 920 385 L 890 398" fill="none" stroke={C.blue} strokeWidth={4} />
          <path d="M 900 425 H 120 L 150 412 M 120 425 L 150 438" fill="none" stroke={C.blue} strokeWidth={4} />
          {[0, 1].map(i => <circle key={i} cx={i ? 920 - ((Math.max(0, t - Q.reflect) * 140) % 800) : 120 + ((Math.max(0, t - Q.reflect) * 140) % 800)} cy={i ? 425 : 385} r={7} fill={C.blue} />)}
        </g>
        <g opacity={ramp(t, Q.add, 0.5)}>
          {[220, 370, 520, 670, 820].map(x => <Arrow key={x} x={x} y={570} dy={-50 * spatial(x) * phase} />)}
        </g>
        {/* Palette shading is schematic energy deposition, without a thermometer or measured temperature. */}
        <rect x={120} y={650} width={800} height={150} rx={14} fill={C.panel} stroke={t >= Q.chocolate ? C.ink : C.dim} strokeWidth={3} />
        {Array.from({ length: 40 }, (_, i) => {
          const x = 120 + i * 20;
          return <rect key={i} x={x} y={651} width={20.2} height={148} fill={C.orange} opacity={0.08 + strength(x + 10) * heat * 0.55} />;
        })}
        {[220, 520, 820].map(x => <ellipse key={x} cx={x} cy={725} rx={30 + 18 * heat} ry={32 + 12 * heat} fill={C.orange} opacity={0.25 + 0.4 * heat} />)}
        {[320, 520, 720].map(x => <line key={x} x1={x} x2={x} y1={655} y2={795} stroke={C.bg2} strokeWidth={4} />)}
        <line x1={125} x2={915} y1={725} y2={725} stroke={C.bg2} strokeWidth={4} />
        {spacing ? <>
          {[220, 520, 820].map(x => <line key={x} x1={x} x2={x} y1={805} y2={860} stroke={C.orange} strokeWidth={3} strokeDasharray="7 7" />)}
          <Bracket x1={220} x2={520} y={875} />
          <Bracket x1={520} x2={820} y={875} opacity={ramp(t, Q.full, 0.5)} />
          <Bracket x1={220} x2={820} y={980} color={C.ink} opacity={ramp(t, Q.full, 0.5)} />
          {t >= Q.trace ? <circle cx={220 + 600 * trace} cy={875} r={9} fill={C.ink} /> : null}
        </> : null}
      </Svg>
      {!spacing ? <>
        <Tag text="ուժեղ" x={220} y={900} width={180} size={34} color={C.orange} opacity={ramp(t, Q.strong, 0.4)} />
        <Tag text="թույլ" x={370} y={965} width={180} size={34} color={C.dim} opacity={ramp(t, Q.weak, 0.4)} />
        <Tag text="ուժեղ" x={520} y={900} width={180} size={34} color={C.orange} opacity={ramp(t, Q.heating, 0.4)} />
      </> : <>
        <Tag text="կես ալիք" x={370} y={925} width={260} size={32} opacity={ramp(t, Q.half, 0.4)} />
        <Tag text={`մոտ ${HALF_LABEL} սմ`} x={370} y={835} width={260} size={34} color={C.orange} opacity={ramp(t, Q.six, 0.35)} />
        <Tag text={`մոտ ${HALF_LABEL} սմ`} x={670} y={835} width={260} size={34} color={C.orange} opacity={ramp(t, Q.twelve, 0.35)} />
        <Tag text={`ամբողջ ալիք՝ մոտ ${FULL_LABEL} սմ`} x={520} y={1025} size={34} opacity={ramp(t, Q.twelve, 0.35)} />
      </>}
    </>
  );
};

const Molecule: React.FC<{ x: number; y: number; angle: number; hot: number }> = ({ x, y, angle, hot }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M 0 0 L 29 -20 M 0 0 L 29 20" stroke={C.ink} strokeWidth={5} />
    <circle r={19} fill={C.blue} />
    <circle cx={29} cy={-20} r={10} fill={C.ink} />
    <circle cx={29} cy={20} r={10} fill={C.ink} />
    <circle r={29} fill="none" stroke={C.orange} strokeWidth={4} opacity={hot} />
  </g>
);
const Water: React.FC<{ t: number }> = ({ t }) => {
  const moving = ramp(t, Q.align, 0.6);
  const interactions = ramp(t, Q.interact, 0.5);
  const heat = ramp(t, Q.heat, 0.7);
  const ions = ramp(t, Q.ions, 0.4);
  const phase = (t - Q.field) * 2.1;
  return (
    <>
      <Source text="Michael Vollmer, 2004 · Christopher S. Baird, 2014" />
      <Status text="Պարզեցված պատկեր" />
      <Svg>
        <rect x={130} y={365} width={780} height={590} rx={28} fill={C.panel} stroke={C.grey} strokeWidth={3} />
        <rect x={133} y={368} width={774} height={584} rx={25} fill={C.orange} opacity={heat * 0.08} />
        {[0, 1, 2, 3, 4].map(i => <Arrow key={i} x={235 + i * 145} y={330} dy={35 * Math.sin(phase)} opacity={ramp(t, Q.field, 0.5)} />)}
        {Array.from({ length: 20 }, (_, i) => {
          const x = 205 + (i % 5) * 145, y = 455 + Math.floor(i / 5) * 140;
          // Bounded rocking (< 50 degrees), phase lag and neighbourhood perturbation, never free spins.
          const angle = 32 * moving * Math.sin(phase - 0.65) + 10 * interactions * Math.sin(phase * 0.7 + i * 1.7);
          const hot = heat * (0.3 + 0.3 * Math.sin(phase + i));
          return <g key={i}>
            {i % 5 < 4 ? <path d={`M ${x + 38} ${y} Q ${x + 72} ${y + 12 * Math.sin(phase + i)} ${x + 115} ${y}`} stroke={C.orange} strokeWidth={3} strokeDasharray="5 6" fill="none" opacity={interactions} /> : null}
            <Molecule x={x} y={y} angle={angle} hot={hot} />
            {i % 5 < 4 ? <circle cx={x + 50 + 65 * ((Math.max(0, t - Q.energy) * 0.6 + i * 0.13) % 1)} cy={y} r={5} fill={C.orange} opacity={ramp(t, Q.energy, 0.4)} /> : null}
          </g>;
        })}
        {[0, 1].map(i => <g key={i} transform={`translate(${385 + i * 290} ${660 + (i ? -1 : 1) * 20 * Math.sin(phase - 0.8)})`} opacity={ions}>
          <circle r={23} fill={C.bg} stroke={C.orange} strokeWidth={3} />
          <text textAnchor="middle" y={11} fill={C.orange} fontFamily={FONT} fontSize={32}>{i ? "−" : "+"}</text>
        </g>)}
      </Svg>
      <Tag text="ջերմություն" x={520} y={1010} size={38} color={C.orange} opacity={heat} />
    </>
  );
};

const Frequency: React.FC<{ t: number }> = ({ t }) => {
  const depth = ramp(t, Q.penetration, 1.3, easeInOut);
  return (
    <>
      <Source text="CCOHS, 2024 · Baird, 2014 · Vollmer, 2004 · նաև ISM հատկացված տիրույթ" />
      <Status text="Պարզեցված պատկեր" />
      <Title text={`Մոտ ${hy(FREQUENCY_HZ / 1e9, 2)} գիգահերց`} on={ramp(t, Q.ghz, 0.4)} y={345} size={54} />
      <Svg>
        <rect x={310} y={555} width={550} height={330} rx={24} fill={C.panel} stroke={C.dim} strokeWidth={4} />
        {Array.from({ length: 22 }, (_, i) => <rect key={i} x={312 + i * 24.8} y={557} width={25} height={326} fill={C.orange} opacity={depth * 0.45 * Math.exp(-i / 7)} />)}
        {[620, 720, 820].map((y,i) => <g key={y} opacity={depth}>
          <path d={`M 150 ${y} H ${310 + 470 * depth} l -17 -12 m 17 12 l -17 12`} stroke={C.blue} strokeWidth={5} fill="none" />
          <circle cx={150 + ((Math.max(0,t-Q.penetration)*100+i*110)%530)} cy={y} r={7} fill={C.blue} />
        </g>)}
      </Svg>
      <Tag text="ջրի հատուկ ռեզոնանսը չէ" x={520} y={475} size={36} color={C.orange} opacity={ramp(t, Q.noResonance, 0.4)} />
      <Tag text="օգտակար խորությամբ" x={520} y={970} size={36} opacity={depth} />
    </>
  );
};

const Doubt: React.FC<{ t: number }> = ({ t }) => {
  const measured = ramp(t, Q.measured, 0.6);
  const complex = ramp(t, Q.complex, 0.7);
  const pxPerCm = 70; // the SAME scale for calculated and observed spacings; no speed-of-light result shown
  return (
    <>
      <Source text="Jefferson Lab · ցուցադրության չափում · մոտավոր խոհանոցային փորձ" />
      <Status text="մոդելավորում" />
      <Svg>
        <Bracket x1={210} x2={210 + HALF_CM * pxPerCm} y={460} />
        {[210, 210 + HALF_CM * pxPerCm].map(x => <circle key={x} cx={x} cy={410} r={22} fill={C.orange} />)}
        <g opacity={measured}>
          <rect x={150} y={585} width={740} height={220} rx={24} fill={C.panel} stroke={C.blue} strokeWidth={3} />
          <Bracket x1={210} x2={210 + OBSERVED_CM * pxPerCm} y={745} color={C.blue} />
          {[210, 210 + OBSERVED_CM * pxPerCm].map(x => <ellipse key={x} cx={x} cy={700} rx={27} ry={18} fill={C.orange} />)}
        </g>
        <g opacity={complex}>
          {Array.from({ length: 9 }, (_,i) => <ellipse key={i} cx={230 + (i%3)*285} cy={885 + Math.floor(i/3)*50} rx={25 + (i%3)*9} ry={15} fill={C.orange} opacity={0.3 + 0.15 * Math.sin(t+i)} />)}
        </g>
      </Svg>
      <Tag text={`մոտ ${HALF_LABEL} սմ`} x={520} y={520} size={44} color={C.orange} opacity={ramp(t, Q.modelSix, 0.35)} />
      <Tag text="≠" x={825} y={550} width={100} size={64} color={C.dim} opacity={ramp(t, Q.no, 0.35)} />
      <Tag text={`փորձ՝ ${hy(OBSERVED_CM, 1)} սմ`} x={520} y={635} size={40} color={C.blue} opacity={measured} />
      <Tag text="դաշտի անհավասարությունը" x={520} y={1030} size={34} color={C.orange} opacity={ramp(t, Q.uneven, 0.4)} />
    </>
  );
};

const PLATE_R = 210;
const WEAK_ANGLE = Math.acos((370 - 520) / PLATE_R);
const plateAngle = (t: number) => {
  if (t < Q.rotate) return 0;
  if (t < Q.plateStrong) return lerp(0, Math.PI / 2, ramp(t, Q.rotate, Q.plateStrong - Q.rotate, easeInOut));
  if (t < Q.plateWeak) return lerp(Math.PI / 2, WEAK_ANGLE, ramp(t, Q.plateStrong, Q.plateWeak - Q.plateStrong, easeInOut));
  return WEAK_ANGLE + Math.max(0, t - Q.plateWeak) * 0.6;
};
const Tolma: React.FC<{ x: number; y: number; angle: number; selected?: boolean; heat?: number }> = ({ x,y,angle,selected=false,heat=0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x={-42} y={-23} width={84} height={46} rx={20} fill={C.khaki} stroke={selected ? C.orange : C.bg} strokeWidth={selected ? 6 : 3} />
    <path d="M -17 -18 L 4 18 M -2 -19 L 19 17" fill="none" stroke={C.bg2} strokeWidth={3} />
    {selected ? <rect x={-49} y={-30} width={98} height={60} rx={25} fill="none" stroke={C.orange} strokeWidth={5} opacity={0.2+heat*0.8} /> : null}
  </g>
);
const Plate: React.FC<{ t: number }> = ({ t }) => {
  const angle = plateAngle(t);
  const tracked = {x:520+PLATE_R*Math.cos(angle),y:655+PLATE_R*Math.sin(angle)};
  const closing = t >= Q.closing;
  return (
    <>
      <Source text="Michael Vollmer, 2004" />
      <Status text="նկարազարդում" />
      <Svg>
        <rect x={110} y={335} width={820} height={650} rx={28} fill={C.bg2} stroke={C.grey} strokeWidth={5} />
        <circle cx={520} cy={655} r={290} fill={C.panel} stroke={C.ink} strokeWidth={5} />
        {/* The field belongs to the oven: it does NOT rotate with the plate. No concentric heat rings. */}
        {Array.from({ length: 24 }, (_,i) => {
          const x=190+i*28;
          const h=2*Math.sqrt(Math.max(0,280**2-(x-520)**2));
          return <rect key={i} x={x-14} y={655-h/2} width={28} height={h} fill={C.orange} opacity={0.04+strength(x)*0.3} />;
        })}
        <circle cx={520} cy={655} r={PLATE_R} fill="none" stroke={C.dim} strokeWidth={2} strokeDasharray="8 8" />
        {Array.from({ length: 8 }, (_,i) => {
          const a=angle+(i+1)*Math.PI/4;
          const r=i%2?125:210;
          return <Tolma key={i} x={520+r*Math.cos(a)} y={655+r*Math.sin(a)} angle={a*180/Math.PI} />;
        })}
        <Tolma x={tracked.x} y={tracked.y} angle={angle*180/Math.PI} selected heat={strength(tracked.x)} />
        <path d={`M ${tracked.x} ${tracked.y-40} L ${tracked.x} ${tracked.y-70}`} stroke={C.orange} strokeWidth={5} opacity={ramp(t,Q.track,0.3)} />
      </Svg>
      {!closing ? <>
        <Tag text="տոլմա" x={520} y={305} size={34} opacity={ramp(t,Q.tolma,0.35)*(1-ramp(t,Q.limits,0.35))} />
        <Tag text="հետևի՛ր նշված կտորին" x={520} y={1025} size={34} opacity={ramp(t,Q.track,0.35)} />
        <Tag text="ուժեղ" x={520} y={355} width={180} size={32} color={C.orange} opacity={ramp(t,Q.plateStrong,0.35)} />
        <Tag text="թույլ" x={370} y={955} width={180} size={32} color={C.dim} opacity={ramp(t,Q.plateWeak,0.35)} />
        <Tag text="նույն ջերմաստիճանը չի ապահովում" x={520} y={305} size={32} color={C.dim} opacity={ramp(t,Q.limits,0.35)} />
      </> : <Title text="Նույն կտորը միշտ նույն տաք կետում չմնա" on={ramp(t,Q.same,0.45)} y={1010} size={38} />}
    </>
  );
};

export const Microwave: React.FC = () => {
  const now = useT();
  // Settle at the last spoken word, then hold every pixel throughout the end tail.
  const t = Math.min(now, Math.min(S.beat("closing").end, Q.stop + 0.5));
  return (
    <AbsoluteFill style={{ background:C.bg, color:C.ink, fontFamily:FONT }}>
      <Backdrop glow={`${C.orange}12`}>
        {t < Q.water ? <Chocolate t={t} /> : t < Q.frequency ? <Water t={t} /> : t < Q.doubt ? <Frequency t={t} /> : t < Q.plate ? <Doubt t={t} /> : <Plate t={t} />}
      </Backdrop>
      <PortraitCaptions pages={S.pages} end={S.duration+TAIL_S} />
      <Audio src={staticFile(`microwave/${S.audio}`)} />
    </AbsoluteFill>
  );
};
