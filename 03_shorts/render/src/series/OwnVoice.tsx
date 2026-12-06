// "Why your own voice sounds strange on a recording" (9:16 Short, draft for review; Q32, 2026-11-27).
// Beats 2-5 are one continuous diagram: a head with the two paths (air around to the ear, bone inside the skull), a
// frequency chart where the bone path adds bass, the microphone that hears only the air path, and the plugged ears.
// The other beats are single scenes. Key moments are tied to the narration's words (timeline.ts).
// Options round 2026-12-05: the `look` prop picks the palette and drawing style (looks.ts); captions are CaptionsV2
// (one size, two lines); the hook and the diagram were redrawn (a phone with a voice memo, a face, waves that travel
// along the air path, a pulse through the bones, a hand that plugs the ear, a "try it now" chip with a timer).
import React from "react";
import { Audio } from "@remotion/media";
import { getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import TL from "../data/own_voice.json";
import { FONT, easeInOut, lerp, pop, ramp } from "../theme";
import { CheckMark, NotEqual } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "./captions";
import { Bg, Bubble, Face, HEAD_PATH, Lbl, Rough, SourceLine, SubscribeEnd, TitleBar, endCardTiming, rel, useRough, useT } from "./kit";
import { LookCtx, lookOf, useLook } from "./looks";
import { Sfx, sceneWhooshes } from "./sfx";
import type { Cue } from "./sfx";

const S = loadTimeline(TL, "own_voice", "portrait_v2");
export const OV_FPS = 30;
const EC = endCardTiming(S.beats); // the subscribe end card after the last word (DECISIONS #39)
const TAIL_S = EC.total - S.duration;
export const OV_FRAMES = Math.ceil(EC.total * OV_FPS);
// ---------- drawings ----------
const HEAD = HEAD_PATH;
const EAR = { x: 300, y: 292 };
const MOUTH = { x: 524, y: 374 };
const INNER = { x: EAR.x + 22, y: EAR.y + 10 }; // the inner ear, where both paths end
const AIR_PATH = `M ${MOUTH.x + 14} ${MOUTH.y} C 660 400 668 150 520 92 C 420 54 330 116 ${EAR.x + 2} ${EAR.y - 40}`;
const BONE_PATH = `M 432 446 L 414 430 L 436 404 L 402 386 L 424 360 L 384 344 L 398 320 L ${INNER.x} ${INNER.y}`;
const AIR_LEN = getLength(AIR_PATH);
const BONE_LEN = getLength(BONE_PATH);
const COCHLEA = `M ${INNER.x} ${INNER.y} m 0 -2 a 6 6 0 1 1 -6 6 a 11 11 0 1 1 11 11 a 17 17 0 1 1 -17 -17`;

// the head in profile with the two sound paths; air / bone in 0..1 (how strongly each is shown)
const HeadPaths: React.FC<{ x: number; y: number; scale: number; t: number; air: number; bone: number; hands?: number; mic?: number; talk?: number }> = ({ x, y, scale, t, air, bone, hands = 0, mic = 0, talk = 0 }) => {
  const L = useLook();
  const rough = L.rough ? "url(#ov-rough)" : undefined;
  const open = talk * Math.abs(Math.sin(t * 9)) * (0.6 + 0.4 * Math.sin(t * 3.1));
  const blink = (t % 3.4) > 3.25 ? 0.15 : 1;
  // sound packets travelling along the air path
  const packets = [0, 1, 2, 3].map((k) => {
    const f = (t * 0.42 + k / 4) % 1;
    const p = getPointAtLength(AIR_PATH, f * AIR_LEN);
    const d = getTangentAtLength(AIR_PATH, f * AIR_LEN);
    if (!p || !d) throw new Error("air path point missing");
    const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI;
    return { p, ang, o: air * Math.sin(Math.PI * f) };
  });
  // a bright pulse running up the bones, twice a second
  const pulse = 70;
  const pf = (t * 1.6) % 1;
  // the hand: from below-left to the ear
  const hx = lerp(120, EAR.x - 4, hands), hy = lerp(760, EAR.y + 6, hands);
  return (
    <svg width={620 * scale} height={600 * scale} viewBox="0 0 620 600" style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      {L.rough ? <Rough id="ov-rough" amount={2.5} /> : null}
      <g filter={rough}>
        <path d={HEAD} fill={L.head} stroke={L.headLine} strokeWidth={L.lineW} strokeLinejoin="round" />
        {/* eye and brow */}
        <ellipse cx={452} cy={238} rx={10} ry={12 * blink} fill={L.headLine} />
        <path d="M 432 206 Q 452 196 474 204" fill="none" stroke={L.headLine} strokeWidth={L.lineW} strokeLinecap="round" />
        {/* mouth: opens while talking */}
        <ellipse cx={518} cy={374} rx={9} ry={1.5 + 9 * open} fill={L.headLine} />
        {/* the ear */}
        <path d={`M ${EAR.x - 16} ${EAR.y - 38} C ${EAR.x + 30} ${EAR.y - 52} ${EAR.x + 38} ${EAR.y + 30} ${EAR.x - 4} ${EAR.y + 42} C ${EAR.x - 18} ${EAR.y + 44} ${EAR.x - 20} ${EAR.y + 30} ${EAR.x - 10} ${EAR.y + 24}`} fill={L.head} stroke={L.headLine} strokeWidth={L.lineW} strokeLinecap="round" />
        <path d={`M ${EAR.x - 4} ${EAR.y - 18} C ${EAR.x + 14} ${EAR.y - 18} ${EAR.x + 14} ${EAR.y + 8} ${EAR.x} ${EAR.y + 10}`} fill="none" stroke={L.headLine} strokeWidth={L.lineW * 0.7} strokeLinecap="round" />
      </g>
      {/* the inner ear (cochlea), lights up when sound reaches it */}
      <path d={COCHLEA} fill="none" stroke={bone > 0.3 ? L.bone : L.faint} strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.max(air, bone)} />
      {/* path 1: out of the mouth, through the air, round to the ear */}
      <path d={AIR_PATH} fill="none" stroke={L.air} strokeWidth={7} strokeLinecap="round" strokeDasharray="3 15" opacity={0.75 * air} />
      {packets.map(({ p, ang, o }, k) => (
        <g key={k} transform={`translate(${p.x} ${p.y}) rotate(${ang})`} opacity={o}>
          <path d="M -4 -30 Q 18 0 -4 30 M -26 -20 Q -10 0 -26 20" fill="none" stroke={L.air} strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M ${MOUTH.x + 34 + k * 24} ${MOUTH.y - 24 - k * 8} q 16 ${24 + k * 4} 0 ${48 + k * 8}`} fill="none" stroke={L.air} strokeWidth={6} strokeLinecap="round" opacity={talk * air * (0.35 + 0.65 * Math.abs(Math.sin(t * 5 - k)))} />
      ))}
      {/* path 2: from the jaw through the skull to the inner ear */}
      <path d={BONE_PATH} fill="none" stroke={L.bone} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" opacity={0.55 * bone} />
      <path d={BONE_PATH} fill="none" stroke={L.bone} strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" opacity={bone} strokeDasharray={`${pulse} ${BONE_LEN + pulse}`} strokeDashoffset={-pf * (BONE_LEN + pulse) + pulse} style={{ filter: bone > 0.5 ? `drop-shadow(0 0 ${10 * bone}px ${L.bone})` : undefined }} />
      {[0, 1].map((k) => {
        const f = (t * 1.6 + k / 2) % 1;
        return <circle key={k} cx={432} cy={446} r={8 + 30 * f} fill="none" stroke={L.bone} strokeWidth={4} opacity={bone * (1 - f)} />;
      })}
      {/* a finger in the ear */}
      {hands > 0 ? (
        <g filter={rough} opacity={Math.min(1, hands * 1.5)} transform={`translate(${hx} ${hy})`}>
          {/* forearm, fist, and the index finger in the ear canal (local origin = the fingertip) */}
          <line x1={-190} y1={330} x2={-62} y2={118} stroke={L.headLine} strokeWidth={70 + L.lineW * 2} strokeLinecap="round" />
          <line x1={-190} y1={330} x2={-62} y2={118} stroke={L.skin} strokeWidth={70} strokeLinecap="round" />
          <line x1={-34} y1={58} x2={0} y2={0} stroke={L.headLine} strokeWidth={30 + L.lineW * 2} strokeLinecap="round" />
          <line x1={-34} y1={58} x2={0} y2={0} stroke={L.skin} strokeWidth={30} strokeLinecap="round" />
          <rect x={-104} y={46} width={96} height={112} rx={40} fill={L.skin} stroke={L.headLine} strokeWidth={L.lineW} transform="rotate(-28 -56 102)" />
          <path d="M -86 98 q 14 -8 30 2 M -78 124 q 14 -8 30 2" fill="none" stroke={L.headLine} strokeWidth={L.lineW * 0.7} strokeLinecap="round" />
        </g>
      ) : null}
      {/* the microphone, catching only path 1 */}
      {mic > 0 ? (
        <g opacity={mic} transform={`translate(${600 - (1 - mic) * 60} 330)`} filter={rough}>
          <rect x="-28" y="-62" width="56" height="96" rx="28" fill={L.panel} stroke={L.headLine} strokeWidth={L.lineW} />
          {[-34, -18, -2, 14].map((yy) => <line key={yy} x1={-14} y1={yy} x2={14} y2={yy} stroke={L.faint} strokeWidth={4} strokeLinecap="round" />)}
          <path d="M -42 8 A 42 42 0 0 0 42 8 M 0 50 V 86 M -26 86 H 26" fill="none" stroke={L.headLine} strokeWidth={L.lineW + 1} strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

const AIR = [40, 70, 95, 110, 100, 85, 70, 58, 45, 35, 26, 18];
const BONE = [95, 85, 60, 34, 14, 4, 0, 0, 0, 0, 0, 0];
// the voice as a frequency chart: air colour = through the air, bone colour = what the bones add (low notes on the left)
const Chart: React.FC<{ y: number; t: number; show: number; bone: number; airK?: number }> = ({ y, t, show, bone, airK = 1 }) => {
  const L = useLook();
  return (
    <div style={{ position: "absolute", left: 140, top: y, width: 800, height: 340, opacity: show }}>
      <svg width={800} height={340} style={{ overflow: "visible" }}>
        {L.rough ? <Rough id="ov-rough-c" amount={4} /> : null}
        <g filter={L.rough ? "url(#ov-rough-c)" : undefined}>
          <line x1="10" y1="270" x2="770" y2="270" stroke={L.faint} strokeWidth="4" strokeLinecap="round" />
          {AIR.map((a, i) => {
            const live = 1 + 0.07 * Math.sin(t * 7 + i * 1.3);
            const x = 30 + i * 62, ah = a * 1.1 * airK * show * live, bh = BONE[i] * 1.1 * bone * live;
            return (
              <g key={i}>
                <rect x={x} y={270 - ah} width={44} height={ah} rx={8} fill={L.air} opacity={0.35 + 0.65 * airK} stroke={L.rough ? L.headLine : "none"} strokeWidth={3} />
                {bh > 1 ? <rect x={x} y={270 - ah - bh} width={44} height={bh} rx={8} fill={L.bone} stroke={L.rough ? L.headLine : "none"} strokeWidth={3} /> : null}
              </g>
            );
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 10, top: 284, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: L.dim }}>ցածր (բաս)</div>
      <div style={{ position: "absolute", right: 30, top: 284, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: L.dim }}>բարձր</div>
    </div>
  );
};

const Wave: React.FC<{ w: number; h: number; t: number; rich: boolean; color: string; played?: number; rest?: string }> = ({ w, h, t, rich, color, played, rest }) => (
  <svg width={w} height={h}>
    {Array.from({ length: 34 }, (_, i) => {
      const base = rich ? 0.55 + 0.45 * Math.abs(Math.sin(i * 0.7)) : 0.28 + 0.3 * Math.abs(Math.sin(i * 1.3));
      const a = base * (0.75 + 0.25 * Math.sin(t * 5 + i));
      const bh = a * h * 0.9;
      const fill = played === undefined || i / 34 <= played ? color : (rest ?? color);
      return <rect key={i} x={i * (w / 34)} y={(h - bh) / 2} width={w / 34 - 4} height={bh} rx={3} fill={fill} />;
    })}
  </svg>
);

// a phone playing a voice memo: waveform with a moving playhead, the time, a pause button
const Phone: React.FC<{ x: number; y: number; t: number; played: number }> = ({ x, y, t, played }) => {
  const L = useLook();
  const secs = Math.floor(played * 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 380, height: 560, borderRadius: 56, background: L.panel, border: `${L.lineW + 4}px solid ${L.headLine}`, boxSizing: "border-box", padding: "60px 34px 0", boxShadow: L.id === "clean" ? "0 30px 60px rgba(20,30,60,0.12)" : undefined }}>
      <div style={{ position: "absolute", left: 140, top: 22, width: 90, height: 18, borderRadius: 9, background: L.headLine, opacity: 0.85 }} />
      <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color: L.dim }}>Ձայնագրություն</div>
      <div style={{ fontFamily: FONT, fontSize: 64, fontWeight: 800, color: L.ink, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>0:0{secs}</div>
      <div style={{ position: "relative", marginTop: 34 }}>
        <Wave w={300} h={150} t={t} rich={false} color={L.air} played={played} rest={L.faint} />
        <div style={{ position: "absolute", left: played * 300, top: -14, width: 5, height: 178, borderRadius: 3, background: L.hot }} />
      </div>
      <div style={{ margin: "40px auto 0", width: 100, height: 100, borderRadius: "50%", background: L.hot, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.04 * Math.sin(t * 6)})` }}>
        <div style={{ display: "flex", gap: 14 }}>
          <div style={{ width: 16, height: 46, borderRadius: 5, background: L.onHot }} />
          <div style={{ width: 16, height: 46, borderRadius: 5, background: L.onHot }} />
        </div>
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Hook: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const cringe = ramp(t, m.cringe, 0.5) * (1 - 0.8 * ramp(t, m.yes, 0.6));
  return (
    <Bg>
      <TitleBar y={300} on={ramp(t, 0, 0.4)}>
        Իսկապե՞ս <span style={{ color: L.hot }}>այսպես</span> եմ խոսում
      </TitleBar>
      <Phone x={130} y={410} t={t} played={Math.min(1, t / 9)} />
      {/* the sound coming out of the phone towards the listener */}
      <svg width={140} height={240} style={{ position: "absolute", left: 520, top: 560, overflow: "visible" }}>
        {[0, 1, 2].map((k) => {
          const f = (t * 1.2 + k / 3) % 1;
          return <path key={k} d={`M ${20 + f * 90} 40 q ${30} 80 0 160`} fill="none" stroke={L.air} strokeWidth={8} strokeLinecap="round" opacity={(1 - f) * 0.9} />;
        })}
      </svg>
      <Face x={640} y={520} size={240} hair={0} cringe={cringe} smile={0.6} />
    </Bg>
  );
};

// "try it now" with a ring that fills during the pause that follows the instruction
const TryChip: React.FC<{ on: number; timer: number }> = ({ on, timer }) => {
  const L = useLook();
  const r = 26, circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 268, display: "flex", justifyContent: "center", opacity: Math.min(1, on), transform: `scale(${0.85 + 0.15 * Math.min(1, on)})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 16px 22px", borderRadius: 60, background: L.hot, boxShadow: L.id === "pop" ? "0 6px 0 #22105C" : undefined }}>
        <svg width={64} height={64} viewBox="0 0 64 64">
          <circle cx={32} cy={32} r={r} fill="none" stroke={L.onHot} strokeOpacity={0.3} strokeWidth={8} />
          <circle cx={32} cy={32} r={r} fill="none" stroke={L.onHot} strokeWidth={8} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - timer)} transform="rotate(-90 32 32)" />
        </svg>
        <div style={{ fontFamily: FONT, fontSize: 54, fontWeight: 900, color: L.onHot }}>Փորձիր հիմա</div>
      </div>
    </div>
  );
};

const Diagram: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const air = ramp(t, m.air, 0.6) * (1 - 0.75 * ramp(t, m.plug, 0.5));
  const bone = ramp(t, m.bone, 0.6) * (1 - ramp(t, m.cut, 0.6)) + ramp(t, m.plug, 0.6) * 1.0;
  const chartIn = ramp(t, m.chart, 0.6);
  const shrink = ramp(t, m.chart - 0.2, 0.8, easeInOut); // the head moves up to make room for the chart
  const tryOn = ramp(t, m.tryIn - 0.1, 0.4);
  const drop = 60 * ramp(t, m.tryIn - 0.4, 0.6, easeInOut); // everything moves down to give the chip room (Hayk, 0:38)
  const boneBars = ramp(t, m.bass, 0.8) * (1 - ramp(t, m.cut, 0.8)) + ramp(t, m.plug, 0.8) * 1.35;
  const micIn = ramp(t, m.mic, 0.5) * (1 - ramp(t, m.tryIn - 0.3, 0.4));
  const hands = ramp(t, m.plug - 0.4, 0.6);
  const label = (text: string, on: number, color: string, y: number) => <Lbl text={text} x={540} y={y + drop} size={38} color={color} opacity={on} />;
  return (
    <Bg>
      <HeadPaths x={lerp(230, 300, shrink)} y={lerp(330, 300, shrink) + drop} scale={lerp(1.0, 0.72, shrink)} t={t} air={air} bone={Math.min(1, bone)} hands={hands} mic={micIn} talk={ramp(t, 0.2, 0.5) * (1 - ramp(t, m.chart, 0.5)) + ramp(t, m.plug, 0.3) * (1 - ramp(t, m.pauseAt, 0.3))} />
      {label("2 ճանապարհ", ramp(t, m.two, 0.4) * (1 - ramp(t, m.air, 0.4)), L.ink, 960)}
      {label("օդով", ramp(t, m.air, 0.4) * (1 - shrink), L.air, 960)}
      {label("ոսկորներով", ramp(t, m.bone, 0.4) * (1 - shrink), L.bone, 1012)}
      <Chart y={650 + drop} t={t} show={chartIn} bone={Math.max(0, boneBars)} airK={1 - 0.6 * ramp(t, m.plug, 0.6)} />
      {label("ոսկորներն ավելացնում են բաս", ramp(t, m.bass, 0.5) * (1 - ramp(t, m.mic, 0.4)), L.bone, 1010)}
      {label("միկրոֆոն՝ միայն օդով", micIn * (1 - ramp(t, m.cut + 0.5, 0.3)), L.ink, 1010)}
      {label("ավելի բարակ, պակաս թավ", ramp(t, m.cut + 0.85, 0.4) * (1 - ramp(t, m.tryIn - 0.3, 0.3)), L.air, 1010)}
      {label("ավելի ուժեղ ու թավ", ramp(t, m.louder, 0.4), L.bone, 1010)}
      {tryOn > 0 ? <TryChip on={tryOn} timer={ramp(t, m.pauseAt, m.pauseLen, (x) => x)} /> : null}
    </Bg>
  );
};

// "All your life you heard a version nobody else hears": you with the rich voice; friends hear the thin one, and
// nod at "the recording"
const UsedTo: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const youOn = ramp(t, 0.1, 0.5);
  const othersOn = ramp(t, m.nobody, 0.5);
  const rec = ramp(t, m.rec, 0.5);
  const nod = ramp(t, m.others, 0.3);
  return (
    <Bg>
      <Face x={110} y={360} size={230} hair={0} smile={0.8} cringe={0.55 * ramp(t, m.strange, 0.3) * (1 - ramp(t, m.others, 0.4))} opacity={youOn} />
      <Bubble x={380} y={320} w={540} h={250} on={pop(t, 0.3, 9, 0.6)} tail="left" border={L.bone}>
        <div style={{ padding: "26px 30px 0", fontFamily: FONT, fontSize: 34, fontWeight: 850, color: L.bone }}>Ինչ լսում ես դու</div>
        <div style={{ padding: "16px 30px" }}><Wave w={470} h={130} t={t} rich color={L.bone} /></div>
      </Bubble>
      {[0, 1, 2].map((k) => (
        <Face key={k} x={90 + k * 125} y={760 + (k % 2) * 30} size={140} hair={k + 1} skin={k + 1} smile={0.6} nod={nod} opacity={ramp(t, m.nobody + k * 0.15, 0.4)} />
      ))}
      <Bubble x={500} y={680} w={400} h={220} on={pop(t, m.nobody + 0.3, 9, 0.6) * othersOn} tail="left" border={L.air}>
        <div style={{ padding: "22px 26px 0", fontFamily: FONT, fontSize: 30, fontWeight: 850, color: L.air, lineHeight: 1.15 }}>Ինչ լսում են մյուսները</div>
        <div style={{ padding: "14px 26px" }}><Wave w={340} h={100} t={t} rich={false} color={L.air} /></div>
      </Bubble>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: "absolute", left: 130 + k * 125, top: 720 + (k % 2) * 30 }}>
          <CheckMark size={44} color={L.air} progress={ramp(t, m.others + 0.2 + k * 0.15, 0.4)} />
        </div>
      ))}
      <Lbl text="= ձայնագրությունը" x={700} y={930} size={38} color={L.air} width={440} opacity={rec} />
    </Bg>
  );
};

// the attractiveness study: anonymous voice cards, one flips to show it was yours, then the two ratings
const Star: React.FC<{ x: number; fill: string; on: number; line: string }> = ({ x, fill, on, line }) => (
  <svg width={46} height={46} viewBox="0 0 50 50" style={{ position: "absolute", left: x, top: 0 }}>
    <path d="M 25 3 L 31 18 L 47 19 L 35 30 L 39 46 L 25 37 L 11 46 L 15 30 L 3 19 L 19 18 Z" fill={on > 0.5 ? fill : "none"} stroke={line} strokeWidth="3.5" strokeLinejoin="round" transform={`rotate(${(1 - Math.min(1, on)) * -40} 25 25)`} />
  </svg>
);
const Study: React.FC<{ m: Record<string, number>; source?: string }> = ({ m, source }) => {
  const t = useT();
  const L = useLook();
  const rough = useRough("ov-rough-study");
  const flip = ramp(t, m.own, 0.7, easeInOut);
  const rate = (k: number, n: number) => ramp(t, m.rated + 0.25 * k + (n === 0 ? 0 : 1.2), 0.3);
  return (
    <Bg>
      <SourceLine text={source} on={ramp(t, 0.2, 0.5)} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 292, textAlign: "center", opacity: ramp(t, 0, 0.4) * (1 - ramp(t, m.question - 0.2, 0.3)) }}>
        <span style={{ display: "inline-block", padding: "10px 28px", borderRadius: 40, background: L.brush ?? L.panel, fontFamily: FONT, fontSize: 38, fontWeight: 850, color: L.ink, transform: `rotate(-2deg) scale(${Math.min(1.05, pop(t, 0, 10, 0.5))})` }}>✦ լավ լուր ✦</span>
      </div>
      <Lbl text="Որքա՞ն գրավիչ է այս ձայնը" x={540} y={296} size={40} weight={850} opacity={ramp(t, m.question, 0.4)} width={900} />
      {[0, 1, 2, 3, 4].map((k) => {
        const you = k === 2;
        const f = you ? flip : 0;
        const showBack = f > 0.5;
        return (
          <div key={k} style={{ position: "absolute", left: 150, top: 380 + k * 112, width: 780, height: 92, perspective: 900, opacity: ramp(t, m.voices + k * 0.15, 0.4), transform: `translateX(${(1 - ramp(t, m.voices + k * 0.15, 0.5)) * 60}px)` }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 22, background: showBack ? L.panel : L.panel, border: `${L.lineW}px solid ${showBack ? L.bone : L.panelLine}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", boxSizing: "border-box", transform: `rotateX(${f * 180}deg)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, transform: showBack ? "rotateX(180deg)" : undefined, width: "100%" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: showBack ? L.bone : L.faint, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="22" height="22" viewBox="0 0 22 22"><path d="M 5 2 L 20 11 L 5 20 Z" fill={showBack ? "#FFFFFF" : L.ink} /></svg>
                </div>
                <Wave w={220} h={56} t={t + k} rich={false} color={showBack ? L.bone : L.dim} />
                <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 850, color: showBack ? L.bone : L.dim, flex: 1 }}>{showBack ? "քո ձայնը" : "?"}</div>
                {showBack ? <div style={{ position: "relative", width: 70, height: 70 }}><Face x={-6} y={-8} size={80} hair={0} smile={0.9} /></div> : null}
              </div>
            </div>
          </div>
        );
      })}
      <svg width={0} height={0}><Rough id="ov-rough-study" amount={3} /></svg>
      <div style={{ position: "absolute", left: 150, top: 960, width: 780, opacity: ramp(t, m.rated - 0.2, 0.4) }}>
        {[{ who: "դու ինքդ", n: 5, c: L.bone }, { who: "ուրիշները", n: 3, c: L.air }].map((r, row) => (
          <div key={row} style={{ position: "relative", height: 56, marginBottom: 6 }}>
            <div style={{ position: "absolute", left: 0, top: 4, width: 250, fontFamily: FONT, fontSize: 34, fontWeight: 850, color: r.c }}>{r.who}</div>
            <div style={{ position: "absolute", left: 270, top: 0, width: 300, height: 50, filter: rough }}>
              {[0, 1, 2, 3, 4].map((k) => <Star key={k} x={k * 54} fill={r.c} line={r.c} on={k < r.n ? rate(k, row) : 0} />)}
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", right: 0, top: 18, fontFamily: FONT, fontSize: 24, fontWeight: 650, color: L.dim }}>օրինակ</div>
      </div>
    </Bg>
  );
};

// the surprise: what you expected (the rich voice, you) is not what you heard (the thin voice, a stranger?)
const WhyCringe: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const surprise = ramp(t, m.surprise, 0.3) * (1 - ramp(t, m.self, 0.4));
  const move = ramp(t, m.self - 0.2, 0.7, easeInOut);
  const heard = ramp(t, m.diff, 0.5);
  const stranger = ramp(t, m.stranger, 0.4);
  return (
    <Bg>
      <Face x={lerp(410, 90, move)} y={lerp(470, 640, move)} size={lerp(260, 220, move)} hair={0} surprise={surprise + 0.6 * stranger} smile={0.4} look={move} />
      <Lbl text="անակնկալ" x={540} y={330} size={54} weight={900} color={L.hot} opacity={ramp(t, m.surprise, 0.3) * (1 - move)} />
      <Bubble x={380} y={330} w={540} h={230} on={pop(t, m.self + 0.2, 9, 0.6)} tail="left" border={L.bone}>
        <div style={{ padding: "24px 28px 0", fontFamily: FONT, fontSize: 32, fontWeight: 850, color: L.bone }}>Սպասում էիր</div>
        <div style={{ padding: "14px 28px", display: "flex", alignItems: "center", gap: 14 }}>
          <Wave w={340} h={110} t={t} rich color={L.bone} />
          <div style={{ position: "relative", width: 90, height: 90 }}><Face x={-4} y={-4} size={96} hair={0} smile={0.9} /></div>
        </div>
      </Bubble>
      <div style={{ position: "absolute", left: 600, top: 572, opacity: heard }}><NotEqual size={70} color={L.ink} /></div>
      <div style={{ position: "absolute", left: 380, top: 660, width: 540, height: 220, borderRadius: 32, background: L.panel, border: `${L.lineW}px solid ${L.air}`, boxSizing: "border-box", opacity: heard, transform: `translateY(${(1 - heard) * 30}px)` }}>
        <div style={{ padding: "22px 28px 0", fontFamily: FONT, fontSize: 32, fontWeight: 850, color: L.air }}>Լսեցիր</div>
        <div style={{ padding: "12px 28px", display: "flex", alignItems: "center", gap: 14 }}>
          <Wave w={340} h={100} t={t} rich={false} color={L.air} />
          <div style={{ position: "relative", width: 90, height: 90 }}>
            <Face x={-4} y={-4} size={96} hair={3} skin={3} smile={0.2} opacity={stranger} />
            <div style={{ position: "absolute", left: 18, top: 6, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: L.dim, opacity: 1 - stranger }}>?</div>
          </div>
        </div>
      </div>
      <Lbl text="օտա՞ր" x={830} y={890} size={36} weight={850} color={L.air} width={200} opacity={stranger} />
    </Bg>
  );
};

// practice: headphones on, replay after replay; the strangeness gauge drops and the face relaxes
const Practice: React.FC<{ m: Record<string, number>; dur: number }> = ({ m, dur }) => {
  const t = useT();
  const L = useLook();
  const rough = useRough("ov-rough-gauge");
  const span = Math.max(2, dur - 2.5);
  const step = span / 6;
  const k = Math.min(5, Math.max(0, Math.floor((t - 0.8) / step))); // replay k + 1 of 6
  const replays = t > 0.8 ? k + 1 : 0;
  const levelOf = (j: number) => (j < 0 ? 1 : 1 - j / 5); // 1 = very strange, 0 = fine
  const shown = t > 0.8 ? lerp(levelOf(k - 1), levelOf(k), ramp(t, 0.8 + k * step, 0.5)) : 1;
  const press = t > 0.8 ? 1 - Math.min(1, (t - 0.8 - k * step) / 0.25) : 0;
  const ang = lerp(-160, -20, 1 - shown); // needle: left = strange, right = fine
  const a = (ang * Math.PI) / 180;
  return (
    <Bg>
      <Face x={110} y={440} size={300} hair={0} headphones={ramp(t, 0.1, 0.5)} cringe={shown > 0.55 ? shown : 0} smile={1 - shown} />
      {/* studio microphone */}
      <svg width={200} height={330} viewBox="0 0 200 330" style={{ position: "absolute", left: 330, top: 640, overflow: "visible" }}>
        <Rough id="ov-rough-gauge" amount={4} />
        <g filter={rough}>
          <rect x="60" y="20" width="80" height="140" rx="40" fill={L.panel} stroke={L.headLine} strokeWidth={L.lineW} />
          {[50, 76, 102, 128].map((yy) => <line key={yy} x1="76" y1={yy} x2="124" y2={yy} stroke={L.faint} strokeWidth="5" strokeLinecap="round" />)}
          <path d="M 36 110 A 64 64 0 0 0 164 110 M 100 176 V 290 M 50 290 H 150" fill="none" stroke={L.headLine} strokeWidth={L.lineW + 2} strokeLinecap="round" />
        </g>
      </svg>
      {/* the gauge */}
      <svg width={400} height={260} viewBox="-200 -200 400 260" style={{ position: "absolute", left: 540, top: 360, overflow: "visible" }}>
        <g filter={rough}>
          <path d="M -170 0 A 170 170 0 0 1 -60 -159" fill="none" stroke={L.bone} strokeWidth="30" />
          <path d="M -60 -159 A 170 170 0 0 1 60 -159" fill="none" stroke={L.hot === L.bone ? "#FFD43B" : L.hot} strokeWidth="30" opacity={0.8} />
          <path d="M 60 -159 A 170 170 0 0 1 170 0" fill="none" stroke={L.air} strokeWidth="30" />
          <line x1={0} y1={0} x2={150 * Math.cos(a)} y2={150 * Math.sin(a)} stroke={L.headLine} strokeWidth="10" strokeLinecap="round" />
          <circle cx={0} cy={0} r={16} fill={L.headLine} />
        </g>
      </svg>
      <Lbl text="տարօրինակություն" x={740} y={640} size={32} color={L.dim} width={420} />
      <div style={{ position: "absolute", left: 640, top: 720, display: "flex", alignItems: "center", gap: 16, opacity: ramp(t, 0.6, 0.4) }}>
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: L.hot, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.18 * press})` }}>
          <svg width="34" height="34" viewBox="0 0 34 34"><path d="M 9 4 L 30 17 L 9 30 Z" fill={L.onHot} /></svg>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 56, fontWeight: 900, color: L.ink, fontVariantNumeric: "tabular-nums" }}>×{Math.max(1, replays)}</div>
      </div>
      <Lbl text="շատերի համար՝ ժամանակի հետ թուլանում է" x={540} y={990} size={34} opacity={ramp(t, m.many, 0.5)} />
    </Bg>
  );
};

// the ending, a callback to the hook: yes, that is how you talk (the phone, and the face now smiling); you just also
// hear yourself from the inside (the head, the bone path glowing)
const Takeaway: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const inside = ramp(t, m.inside, 0.6, easeInOut);
  return (
    <Bg>
      <TitleBar y={300} on={ramp(t, 0.05, 0.5)}>
        Այո, <span style={{ color: L.hot }}>այդպես</span> ես խոսում
      </TitleBar>
      <div style={{ opacity: 1 - inside, transform: `translateX(${-80 * inside}px)` }}>
        <Phone x={130} y={420} t={t} played={(t / 6) % 1} />
      </div>
      <Face x={640} y={500} size={240} hair={0} smile={1} nod={ramp(t, 0.3, 0.3) * (1 - inside)} opacity={1 - inside} />
      <div style={{ opacity: inside }}>
        <HeadPaths x={230} y={400} scale={0.95} t={t} air={0.5} bone={inside} talk={0.6} />
      </div>
      <Lbl text="+ ներսից՝ ոսկորներով" x={540} y={1000} size={40} weight={850} color={L.bone} opacity={ramp(t, m.inside + 0.4, 0.4)} />
    </Bg>
  );
};

type G = { keys: string[]; render: (dur: number) => React.ReactNode };
const GROUPS: G[] = [
  { keys: ["hook"], render: () => {
    const g0 = S.beat("hook").start;
    return <Hook m={{ cringe: rel(g0, S.at("hook", "իսկապե")), yes: rel(g0, S.at("hook", "Այո")) }} />;
  } },
  { keys: ["two_paths", "bone_bass", "recording", "try"], render: () => {
    const g0 = S.beat("two_paths").start;
    const tryBeat = S.beat("try");
    const lastWord = tryBeat.words[tryBeat.words.length - 1];
    return <Diagram m={{
      two: rel(g0, S.at("two_paths", "երկու")), air: rel(g0, S.at("two_paths", "օդով")), bone: rel(g0, S.at("two_paths", "ներսից")),
      chart: rel(g0, S.beat("bone_bass").start), bass: rel(g0, S.at("bone_bass", "Դրա")),
      mic: rel(g0, S.at("recording", "միկրոֆոնը")), cut: rel(g0, S.at("recording", "Ոսկորների")),
      tryIn: rel(g0, S.at("try", "Փորձիր")), plug: rel(g0, S.at("try", "խոսիր")), louder: rel(g0, S.at("try", "Ձայնդ")),
      pauseAt: rel(g0, lastWord.end), pauseLen: Math.max(0.5, S.slotEnd("try", TAIL_S) - lastWord.end),
    }} />;
  } },
  { keys: ["used_to"], render: () => {
    const g0 = S.beat("used_to").start;
    return <UsedTo m={{ nobody: rel(g0, S.at("used_to", "ոչ")), rec: rel(g0, S.at("used_to", "Ձայնագրությունը")), strange: rel(g0, S.at("used_to", "անծանոթ")), others: rel(g0, S.at("used_to", "մյուսների")) }} />;
  } },
  { keys: ["study"], render: () => {
    const g0 = S.beat("study").start;
    return <Study source={S.beat("study").screen_small} m={{ question: rel(g0, S.at("study", "գնահատում", 0)), voices: rel(g0, S.at("study", "տարբեր")), own: rel(g0, S.at("study", "իրենց", 0)), rated: rel(g0, S.at("study", "Մարդիկ")) }} />;
  } },
  { keys: ["why_cringe"], render: () => {
    const g0 = S.beat("why_cringe").start;
    return <WhyCringe m={{ surprise: rel(g0, S.at("why_cringe", "անակնկալն")), self: rel(g0, S.at("why_cringe", "Ձայնը")), diff: rel(g0, S.at("why_cringe", "ուրիշ")), stranger: rel(g0, S.at("why_cringe", "օտարին")) }} />;
  } },
  { keys: ["practice"], render: (dur) => {
    const g0 = S.beat("practice").start;
    return <Practice dur={dur} m={{ many: rel(g0, S.at("practice", "շատերի")) }} />;
  } },
  { keys: ["takeaway"], render: () => <Takeaway m={{ inside: rel(S.beat("takeaway").start, S.at("takeaway", "Պարզապես")) }} /> },
];

// sound effects, on the same words as the animation (2026-12-06; the end card adds its own)
const tryWords = S.beat("try").words;
const tryPause = { from: tryWords[tryWords.length - 1].end, to: S.slotEnd("try", TAIL_S) };
const practice = { start: S.beat("practice").start, len: S.slotEnd("practice", TAIL_S) - S.beat("practice").start };
const CUES: Cue[] = [
  ...sceneWhooshes(GROUPS.map((g) => S.beat(g.keys[0]).start)),
  { t: S.beat("hook").start + 0.35, name: "click" }, // play on the phone
  { t: S.at("hook", "իսկապե"), name: "pop" }, // the face cringes
  { t: S.at("two_paths", "երկու"), name: "pop" },
  { t: S.at("two_paths", "օդով"), name: "swish" }, // waves through the air
  { t: S.at("two_paths", "ներսից"), name: "thud" }, // the pulse through the bones
  { t: S.beat("bone_bass").start, name: "pop" }, // the chart
  { t: S.at("bone_bass", "Դրա"), name: "pluck" }, // the bass bars
  { t: S.at("recording", "միկրոֆոնը"), name: "pop" },
  { t: S.at("recording", "Ոսկորների"), name: "swish" }, // the bone bars go
  { t: S.at("try", "Փորձիր"), name: "ding" }, // try it now
  { t: S.at("try", "Ձայնդ"), name: "pluck" },
  ...Array.from({ length: Math.max(0, Math.floor(tryPause.to - tryPause.from - 0.3)) }, (_, k) => ({ t: tryPause.from + 0.5 + k, name: "tick" as const, gain: 0.35 })),
  { t: S.beat("used_to").start + 0.3, name: "pop" },
  { t: S.at("used_to", "ոչ"), name: "pop" },
  ...[0, 1, 2].map((k) => ({ t: S.at("used_to", "մյուսների") + 0.2 + k * 0.15, name: "tick" as const })),
  { t: S.beat("study").start + 0.05, name: "chime" }, // good news
  { t: S.at("study", "տարբեր"), name: "pop" },
  { t: S.at("study", "իրենց", 0), name: "swish" }, // the card flips
  ...[0, 1, 2, 3, 4].map((k) => ({ t: S.at("study", "Մարդիկ") + 0.25 * k, name: "pluck" as const, gain: 0.4 })),
  ...[0, 1, 2].map((k) => ({ t: S.at("study", "Մարդիկ") + 1.2 + 0.25 * k, name: "pluck" as const, gain: 0.3 })),
  { t: S.at("why_cringe", "անակնկալն"), name: "thud" },
  { t: S.at("why_cringe", "Ձայնը") + 0.2, name: "pop" },
  { t: S.at("why_cringe", "ուրիշ"), name: "pop" },
  { t: S.at("why_cringe", "օտարին"), name: "pluck" },
  ...Array.from({ length: 6 }, (_, k) => ({ t: practice.start + 0.8 + (k * Math.max(2, practice.len - 2.5)) / 6, name: "click" as const, gain: 0.45 })),
  { t: S.beat("takeaway").start + 0.05, name: "ding" },
  { t: S.at("takeaway", "Պարզապես"), name: "swish" },
];

export const OwnVoice: React.FC<{ look: string }> = ({ look }) => {
  const L = lookOf(look);
  return (
    <LookCtx.Provider value={L}>
      <AbsoluteFill style={{ background: L.bg }}>
        {GROUPS.map((g) => {
          const from = Math.round(S.beat(g.keys[0]).start * OV_FPS);
          const len = Math.round(S.slotEnd(g.keys[g.keys.length - 1], TAIL_S) * OV_FPS) - from;
          return (
            <Sequence key={g.keys[0]} name={g.keys.join("+")} from={from} durationInFrames={len}>
              {g.render(len / OV_FPS)}
            </Sequence>
          );
        })}
        <Sequence from={Math.round(EC.from * OV_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
        <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={L} />
        <Sfx cues={CUES} />
        <Audio src={staticFile(`own_voice/${S.audio}`)} />
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
