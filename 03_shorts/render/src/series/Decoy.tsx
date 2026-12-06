// "The decoy effect: why a medium popcorn exists" (9:16 Short, draft for review; DECISIONS #28).
// Popcorn buckets drawn to their stated sizes (x1, x2, x3), the magazine experiment as the showcase (100 buyers that
// re-flow when the decoy is removed), why it works (a balance that tips at once vs the hard question), the decoy
// everywhere, the honest limits, and the closing question. Moments tied to the narration.
// 2026-12-05: the paper look (looks.ts, kit.tsx) and CaptionsV2; every study's source on screen (SourceLine, from the
// beat's screen_small); bigger drawings that fill the frame (Hayk's review comments).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, random, staticFile } from "remotion";
import TL from "../data/decoy_popcorn.json";
import { FONT, easeInOut, lerp, pop, ramp } from "../theme";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "./captions";
import { Bg, Lbl, Rough, SourceLine, SubscribeEnd, TitleBar, endCardTiming, rel, useRough, useT } from "./kit";
import { LookCtx, lookOf, useLook } from "./looks";

const S = loadTimeline(TL, "decoy_popcorn", "portrait_v2");
export const DECOY_FPS = 30;
const EC = endCardTiming(S.beats); // the subscribe end card after the last word (DECISIONS #39)
const TAIL_S = EC.total - S.duration;
export const DECOY_FRAMES = Math.ceil(EC.total * DECOY_FPS);
const src = (key: string) => S.beat(key).screen_small;

// a popcorn bucket; size 1, 2 or 3 is the volume, drawn with the area growing in proportion (scale = sqrt(size))
const Bucket: React.FC<{ cx: number; bottom: number; size: number; price?: string; glow?: number; ghost?: number; hook?: number; opacity?: number; base?: number }> = ({ cx, bottom, size, price, glow = 0, ghost = 0, hook = 0, opacity = 1, base = 150 }) => {
  const L = useLook();
  const rough = useRough("dc-rough-bucket");
  const k = Math.sqrt(size);
  const w = base * k, h = base * 1.25 * k, top = 44 * k;
  const stripes = 5;
  return (
    <div style={{ position: "absolute", left: cx - w / 2 - 24, top: bottom - h - top, width: w + 48, opacity: opacity * (1 - 0.55 * ghost), filter: glow ? `drop-shadow(0 0 ${26 * glow}px ${L.hot})` : undefined }}>
      <svg width={w + 48} height={h + top + 8} viewBox={`0 0 ${w + 48} ${h + top + 8}`} style={{ overflow: "visible" }}>
        <Rough id="dc-rough-bucket" amount={4} />
        <g filter={rough}>
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={24 + (w / 8) * i} cy={top - 4 - 10 * Math.abs(Math.sin(i * 1.7))} r={20 * k} fill="#FFF3CF" stroke={L.headLine} strokeWidth={3} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={`b${i}`} cx={24 + w * 0.12 + (w / 5.2) * i} cy={top - 26 * k} r={18 * k} fill="#FFF3CF" stroke={L.headLine} strokeWidth={3} />
          ))}
          <path d={`M 24 ${top} L ${w + 24} ${top} L ${w + 24 - 16 * k} ${h + top} L ${24 + 16 * k} ${h + top} Z`} fill="#FFFFFF" stroke={L.headLine} strokeWidth={L.lineW} strokeLinejoin="round" />
          {Array.from({ length: stripes }, (_, i) => {
            const x0 = 24 + (w / stripes) * i + w / (stripes * 4), x1 = x0 + w / (stripes * 2);
            const shrink = (x: number) => 24 + 16 * k + ((x - 24) * (w - 32 * k)) / w;
            return <path key={i} d={`M ${x0} ${top} L ${x1} ${top} L ${shrink(x1)} ${h + top} L ${shrink(x0)} ${h + top} Z`} fill={L.bone} />;
          })}
          <path d={`M 24 ${top} L ${w + 24} ${top} L ${w + 24 - 16 * k} ${h + top} L ${24 + 16 * k} ${h + top} Z`} fill="none" stroke={L.headLine} strokeWidth={L.lineW} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ textAlign: "center", fontFamily: FONT, fontSize: 28, fontWeight: 750, color: L.dim, marginTop: 4 }}>×{size}</div>
      {price ? (
        <div style={{ textAlign: "center", marginTop: 4 }}>
          <span style={{ display: "inline-block", padding: "6px 18px", borderRadius: 14, background: L.panel, border: `${L.lineW - 1}px solid ${L.headLine}`, fontFamily: FONT, fontSize: 40, fontWeight: 900, color: L.ink }}>{price}</span>
        </div>
      ) : null}
      {hook > 0 ? (
        <div style={{ position: "absolute", left: (w + 48) / 2 - 30, top: -110, opacity: hook, transform: `translateY(${(1 - hook) * -60}px) rotate(${Math.sin(hook * 6) * 6}deg)` }}>
          <svg width="60" height="100" viewBox="0 0 44 70"><path d="M 22 0 V 44 A 14 14 0 1 1 8 30" fill="none" stroke={L.headLine} strokeWidth="6" strokeLinecap="round" /><path d="M 4 26 L 8 30 L 12 24" fill="none" stroke={L.headLine} strokeWidth="5" strokeLinecap="round" /></svg>
        </div>
      ) : null}
    </div>
  );
};

// a buyer: a little person
const Buyer: React.FC<{ x: number; y: number; color: string; size?: number; opacity?: number }> = ({ x, y, color, size = 30, opacity = 1 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 50 60" style={{ position: "absolute", left: x, top: y, opacity }}>
    <circle cx="25" cy="15" r="12" fill={color} />
    <path d="M 4 58 Q 25 22 46 58 Z" fill={color} />
  </svg>
);

// ---------- the popcorn part (hook, choice, medium, gift, name): one continuous scene ----------
const Popcorn: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const hookOut = ramp(t, m.choice - 0.4, 0.4);
  const mediumIn = m.medium ? Math.min(1.05, pop(t, m.medium, 9, 0.55)) : 0;
  const ask = ramp(t, m.ask, 0.4) * (1 - ramp(t, m.medium - 0.3, 0.3));
  const drift = ramp(t, m.gift + 0.8, 3.0, easeInOut);
  const decoy = ramp(t, m.name, 0.5);
  const plus = ramp(t, m.gift + 0.6, 0.4) * (1 - decoy);
  return (
    <Bg>
      {/* the hook: three buckets, the medium flickering, the large glowing */}
      <div style={{ opacity: 1 - hookOut }}>
        <TitleBar y={300} on={ramp(t, 0.1, 0.5)} size={52} lines={2}>
          Միջինն օգնում է, որ <span style={{ color: L.hot }}>վաճառվի մեծը</span>
        </TitleBar>
        <Bucket cx={230} bottom={900} size={1} />
        <Bucket cx={520} bottom={900} size={2} ghost={0.5 + 0.5 * Math.sin(t * 9)} />
        <Bucket cx={810} bottom={900} size={3} glow={0.6 + 0.4 * Math.sin(t * 3)} />
      </div>
      {/* the choice and the decoy */}
      <div style={{ opacity: hookOut }}>
        <SourceLine text={src("choice")} on={ramp(t, m.choice, 0.4) * (1 - ramp(t, m.name - 0.3, 0.3))} />
        <SourceLine text={src("name")} on={ramp(t, m.name, 0.4)} />
        <Bucket cx={210} bottom={830} size={1} price="1000 ֏" />
        <Bucket cx={800} bottom={830} size={3} price="2000 ֏" glow={ramp(t, m.gift, 0.6)} />
        {mediumIn > 0 ? <div style={{ transform: `translateY(${(1 - Math.min(1, mediumIn)) * -200}px)` }}><Bucket cx={505} bottom={830} size={2} price="1800 ֏" opacity={Math.min(1, mediumIn * 1.5)} hook={decoy} /></div> : null}
        {/* which one? a hand cursor hops between the two */}
        <Lbl text="Ո՞րը կվերցնես" x={540} y={330} size={50} weight={900} opacity={ask} />
        <svg width="90" height="110" viewBox="0 0 60 74" style={{ position: "absolute", left: lerp(170, 760, 0.5 + 0.5 * Math.sin(t * 2.6)), top: 420 + 10 * Math.sin(t * 7), opacity: ask }}>
          <path d="M 22 4 C 22 0 30 0 30 4 V 30 L 44 32 C 52 34 54 40 52 48 L 48 66 C 47 70 44 72 40 72 H 22 C 18 72 16 70 14 66 L 4 46 C 2 42 6 38 10 40 L 22 48 Z" fill="#FFFFFF" stroke={L.headLine} strokeWidth="4" strokeLinejoin="round" />
        </svg>
        {/* +200 for one more small bucket: an arrow from the medium to the large */}
        <svg width="360" height="160" style={{ position: "absolute", left: 470, top: 360, overflow: "visible", opacity: plus }}>
          <path d="M 40 130 C 90 20 230 20 290 110" fill="none" stroke={L.hot} strokeWidth="9" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - plus)} />
          <path d="M 268 100 L 292 114 L 296 86" fill="none" stroke={L.hot} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", left: 470, top: 290, width: 360, textAlign: "center", fontFamily: FONT, fontSize: 48, fontWeight: 900, color: L.hot, opacity: plus }}>
          +200 ֏ <span style={{ fontSize: 32, color: L.ink }}>= +1 փոքր</span>
        </div>
        {/* buyers walk from the small to the large */}
        {Array.from({ length: 16 }, (_, i) => {
          const x0 = 130 + random(`x${i}`) * 170, x1 = 690 + random(`y${i}`) * 200;
          const k = Math.min(1, Math.max(0, drift * 1.3 - i * 0.02));
          return <Buyer key={i} x={lerp(x0, x1, k)} y={1000 + random(`r${i}`) * 50 - 14 * Math.abs(Math.sin(k * 12 + i))} color={L.air} opacity={ramp(t, m.gift + 0.4, 0.4) * (1 - ramp(t, m.name + 3, 0.5))} />;
        })}
        <div style={{ position: "absolute", left: 505 - 110, top: 330, width: 220, textAlign: "center", opacity: decoy, transform: `scale(${0.6 + 0.4 * Math.min(1, pop(t, m.name, 9, 0.5))})` }}>
          <span style={{ display: "inline-block", padding: "8px 26px", borderRadius: 18, background: L.hot, color: L.onHot, fontFamily: FONT, fontSize: 50, fontWeight: 900, transform: "rotate(-4deg)" }}>խայծ</span>
        </div>
        <Lbl text="ամենամաքուր դեպքում՝ վատ ամեն ինչով" x={540} y={1010} size={36} weight={800} opacity={ramp(t, m.pure, 0.4)} />
      </div>
    </Bg>
  );
};

// ---------- the magazine experiment ----------
const Magazine: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const flow1 = ramp(t, m.students - 0.3, 1.6, easeInOut);
  const removed = ramp(t, m.removed, 0.7, easeInOut);
  const flow2 = ramp(t, m.removed + 0.8, 1.6, easeInOut);
  const cardX = [120, 395, 670];
  const cards = [["Միայն կայքը", "$59"], ["Միայն տպագիրը", "$125"], ["Տպագիր + կայք", "$125"]];
  // 100 buyers: before 16 web / 0 print / 84 both; after 68 web / 32 both
  const before = (i: number) => (i < 16 ? 0 : 2);
  const after = (i: number) => (i < 68 ? 0 : 2);
  const count = (fn: (i: number) => number, c: number) => Array.from({ length: 100 }, (_, i) => fn(i)).filter((x) => x === c).length;
  const shown = (c: number) => Math.round(lerp(count(before, c) * flow1, count(after, c), flow2));
  const colour = (c: number) => (c === 2 ? L.hot : L.air);
  return (
    <Bg>
      <SourceLine text={src("economist")} on={ramp(t, 0.2, 0.5)} />
      <TitleBar y={292} on={ramp(t, 0.15, 0.5)} size={44}>«Էկոնոմիստ» ամսագիր</TitleBar>
      {/* a magazine cover until the offers appear */}
      <svg width="300" height="400" viewBox="0 0 260 340" style={{ position: "absolute", left: 390, top: 430, opacity: ramp(t, 0.3, 0.5) * (1 - ramp(t, m.offers - 0.3, 0.4)), transform: `rotate(${-4 + 2 * Math.sin(t * 2)}deg)` }}>
        <rect x="10" y="10" width="240" height="320" rx="14" fill="#FFFFFF" stroke={L.headLine} strokeWidth="5" />
        <rect x="30" y="30" width="200" height="56" rx="6" fill={L.bone} />
        <rect x="30" y="110" width="200" height="120" rx="6" fill={L.brush ?? L.faint} />
        {[250, 272, 294].map((y) => <rect key={y} x="30" y={y} width="200" height="10" rx="5" fill={L.faint} />)}
      </svg>
      {cards.map(([name, price], c) => (
        <div key={c} style={{ position: "absolute", left: cardX[c], top: 430, width: 255, height: 200, borderRadius: 26, background: L.panel, border: `${L.lineW}px solid ${c === 2 ? L.hot : L.headLine}`, textAlign: "center", padding: "22px 10px", boxSizing: "border-box",
          opacity: ramp(t, m.offers + c * 0.5, 0.4) * (c === 1 ? 1 - removed : 1), transform: c === 1 ? `translateY(${removed * 300}px) rotate(${removed * 16}deg)` : `scale(${0.9 + 0.1 * ramp(t, m.offers + c * 0.5, 0.4)})` }}>
          <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 800, color: L.ink, lineHeight: 1.15, height: 74 }}>{name}</div>
          <div style={{ fontFamily: FONT, fontSize: 58, fontWeight: 900, color: c === 2 ? L.hot : L.ink }}>{price}</div>
        </div>
      ))}
      {Array.from({ length: 100 }, (_, i) => {
        const c = flow2 > 0 ? after(i) : before(i);
        const c0 = before(i);
        const slot = (cc: number, fn: (j: number) => number) => {
          const rank = Array.from({ length: i }, (_, j) => fn(j)).filter((x) => x === cc).length;
          return { x: cardX[cc] + 18 + (rank % 10) * 23, y: 660 + Math.floor(rank / 10) * 24 };
        };
        const p0 = { x: 530, y: 1040 };
        const a = slot(c0, before), b = slot(c, after);
        const x = flow2 > 0 ? lerp(a.x, b.x, flow2) : lerp(p0.x, a.x, flow1);
        const y = flow2 > 0 ? lerp(a.y, b.y, flow2) : lerp(p0.y, a.y, flow1);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 18, borderRadius: "50%", background: colour(c), border: `2px solid ${L.headLine}`, opacity: ramp(t, m.students - 0.4, 0.3) }} />;
      })}
      {[0, 2].map((c) => (
        <div key={c} style={{ position: "absolute", left: cardX[c], width: 255, top: 900, textAlign: "center", fontFamily: FONT, fontSize: 72, fontWeight: 900, color: colour(c), opacity: ramp(t, m.students, 0.4), fontVariantNumeric: "tabular-nums" }}>{shown(c)}%</div>
      ))}
      <div style={{ position: "absolute", left: cardX[1], width: 255, top: 900, textAlign: "center", fontFamily: FONT, fontSize: 72, fontWeight: 900, color: L.dim, opacity: ramp(t, m.students, 0.4) * (1 - removed) }}>0%</div>
      <Lbl text="«միայն տպագիրը» հանեցին" x={540} y={1010} size={34} weight={800} opacity={ramp(t, m.removed + 0.4, 0.4)} />
    </Bg>
  );
};

// why it works: comparing is easy (the balance tips at once), valuing is hard (the price against your wallet)
const Why: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const rough = useRough("dc-rough-why");
  const easy = ramp(t, m.easy, 0.4);
  const tip = ramp(t, m.easy + 0.6, 0.6, easeInOut) * 14;
  const hard = ramp(t, m.hard, 0.5);
  const wobble = hard * 5 * Math.sin(t * 3);
  return (
    <Bg>
      <Lbl text="Համեմատել՝ հեշտ" x={300} y={300} size={42} weight={900} color={L.air} width={440} opacity={easy} />
      <Lbl text="Գնահատել՝ դժվար" x={790} y={300} size={42} weight={900} color={L.hot} width={440} opacity={hard} />
      {/* the easy balance: both vs print only */}
      <svg width={500} height={565} viewBox="-270 -40 540 520" style={{ position: "absolute", left: 60, top: 400, opacity: easy * (1 - 0.55 * hard), overflow: "visible" }}>
        <Rough id="dc-rough-why" amount={4} />
        <g filter={rough}>
          <path d="M 0 0 V 420 M -90 420 H 90" stroke={L.headLine} strokeWidth="10" strokeLinecap="round" />
          <g transform={`rotate(${-tip})`}>
            <line x1={-190} y1={0} x2={190} y2={0} stroke={L.headLine} strokeWidth="10" strokeLinecap="round" />
            <g transform={`translate(-170 0) rotate(${tip})`}>
              <path d="M 0 0 L -60 120 M 0 0 L 60 120" stroke={L.headLine} strokeWidth="4" />
              <path d="M -80 120 Q 0 170 80 120 Z" fill={L.panel} stroke={L.headLine} strokeWidth="5" />
              <text x={0} y={104} textAnchor="middle" fontFamily={FONT} fontSize="28" fontWeight="850" fill={L.ink}>տպագիր+կայք</text>
            </g>
            <g transform={`translate(170 0) rotate(${tip})`}>
              <path d="M 0 0 L -60 120 M 0 0 L 60 120" stroke={L.headLine} strokeWidth="4" />
              <path d="M -80 120 Q 0 170 80 120 Z" fill={L.panel} stroke={L.headLine} strokeWidth="5" />
              <text x={0} y={104} textAnchor="middle" fontFamily={FONT} fontSize="28" fontWeight="850" fill={L.ink}>միայն տպագիր</text>
            </g>
          </g>
          <circle cx={0} cy={0} r={14} fill={L.headLine} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 270, top: 920, fontFamily: FONT, fontSize: 90, fontWeight: 900, color: L.air, opacity: ramp(t, m.easy + 1.0, 0.3) * (1 - 0.55 * hard), transform: `scale(${Math.min(1.1, pop(t, m.easy + 1.0, 10, 0.5))})` }}>✓</div>
      {/* the hard one: $125 against a wallet, the scale keeps wobbling */}
      <div style={{ position: "absolute", left: 590, top: 420, width: 400, opacity: hard, transform: `scale(${0.9 + 0.12 * hard}) rotate(${wobble}deg)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <span style={{ padding: "10px 20px", borderRadius: 16, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, fontFamily: FONT, fontSize: 52, fontWeight: 900, color: L.ink }}>$125</span>
          <span style={{ fontFamily: FONT, fontSize: 60, fontWeight: 900, color: L.dim }}>?</span>
          <svg width="130" height="100" viewBox="0 0 200 150"><rect x="10" y="20" width="180" height="120" rx="18" fill="#B97D55" stroke={L.headLine} strokeWidth="6" /><rect x="120" y="55" width="70" height="50" rx="12" fill="#D9A273" stroke={L.headLine} strokeWidth="5" /><circle cx="145" cy="80" r="9" fill={L.hot} /></svg>
        </div>
        <div style={{ marginTop: 30, textAlign: "center", fontFamily: FONT, fontSize: 36, fontWeight: 800, color: L.ink, lineHeight: 1.25 }}>արժե՞ ընդհանրապես վճարել</div>
      </div>
    </Bg>
  );
};

// the same structure everywhere: coffee, phone plans, streaming; the middle option is the decoy
const Cup: React.FC<{ s: number; color: string; line: string }> = ({ s, color, line }) => (
  <svg width={44 * s} height={56 * s} viewBox="0 0 44 56"><path d="M 4 10 H 40 L 36 52 H 8 Z" fill={color} stroke={line} strokeWidth="3" strokeLinejoin="round" /><rect x="2" y="4" width="40" height="8" rx="3" fill="#FFFFFF" stroke={line} strokeWidth="3" /></svg>
);
const Everywhere: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const rows: [string, React.ReactNode[], string[], number][] = [
    ["սուրճ", [0.9, 1.15, 1.4].map((s, k) => <Cup key={k} s={s} color={L.brush ?? L.air} line={L.headLine} />), ["S", "M", "L"], m.coffee],
    ["բջջային կապ", [], ["10 ԳԲ", "50 ԳԲ", "60 ԳԲ"], m.phone],
    ["ֆիլմեր, երաժշտություն", [], ["Հիմնական", "Ստանդարտ", "Պրեմիում"], m.subs],
  ];
  return (
    <Bg>
      <TitleBar y={292} on={ramp(t, 0.1, 0.5)} size={46}>Երեք տարբերակ՝ <span style={{ color: L.hot }}>ամենուր</span></TitleBar>
      {rows.map(([label, icons, opts, t0], r) => (
        <div key={r} style={{ position: "absolute", left: 120, top: 400 + r * 215, width: 840, opacity: ramp(t, t0, 0.4), transform: `translateX(${(1 - ramp(t, t0, 0.5)) * 80}px)` }}>
          <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: L.dim, marginBottom: 10 }}>{label}</div>
          <div style={{ display: "flex", gap: 20 }}>
            {opts.map((o, k) => (
              <div key={k} style={{ position: "relative", flex: 1, height: 120, borderRadius: 22, background: L.panel, border: `${L.lineW}px solid ${k === 1 ? L.hot : L.headLine}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: FONT, fontSize: 34, fontWeight: 850, color: L.ink }}>
                {icons[k] ?? null}{o}
                {k === 1 ? (
                  <span style={{ position: "absolute", top: -22, right: -10, padding: "4px 12px", borderRadius: 12, background: L.hot, color: L.onHot, fontSize: 24, fontWeight: 900, opacity: ramp(t, t0 + 0.5, 0.3), transform: `rotate(6deg) scale(${Math.min(1.1, pop(t, t0 + 0.5, 10, 0.5))})` }}>խայծ</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ))}
    </Bg>
  );
};

// the limits: no effect found in 19 studies with natural choices (tasting, photos, descriptions); in other experiments
// it showed up more often with numbers only, but not always. Fact-check D3, D4 (2026-12-06): the 19 were not all
// tasting studies, the numbers comparison came from other experiments, and "not found" is not "zero", so no bars.
const Limits: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const panel = (x: number, title: string, on: number, note: string, art: React.ReactNode) => (
    <div style={{ position: "absolute", left: x, top: 400, width: 400, height: 520, borderRadius: 30, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, padding: 28, boxSizing: "border-box", opacity: on, transform: `translateY(${(1 - on) * 40}px)` }}>
      <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 850, color: L.ink, height: 90, lineHeight: 1.2 }}>{title}</div>
      <div style={{ height: 190, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>{art}</div>
      <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: L.ink, marginTop: 30, lineHeight: 1.3 }}>{note}</div>
    </div>
  );
  const tag = (s: string) => <span style={{ padding: "8px 14px", borderRadius: 12, background: L.panel, border: `3px solid ${L.headLine}`, fontFamily: FONT, fontSize: 30, fontWeight: 900, color: L.ink }}>{s}</span>;
  const photo = (
    <svg width={84} height={70} viewBox="0 0 84 70">
      <rect x="3" y="3" width="78" height="64" rx="8" fill="#FFFFFF" stroke={L.headLine} strokeWidth="4" />
      <path d="M 10 58 L 32 30 L 46 46 L 56 37 L 74 58 Z" fill={L.brush ?? L.air} stroke={L.headLine} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="62" cy="19" r="7" fill={L.hot} />
    </svg>
  );
  const card = (
    <svg width={64} height={80} viewBox="0 0 64 80">
      <rect x="3" y="3" width="58" height="74" rx="8" fill="#FFFFFF" stroke={L.headLine} strokeWidth="4" />
      {[20, 33, 46, 59].map((y, k) => <line key={y} x1="13" x2={k === 3 ? 36 : 51} y1={y} y2={y} stroke={L.dim} strokeWidth="5" strokeLinecap="round" />)}
    </svg>
  );
  return (
    <Bg>
      <SourceLine text={src("limits")} on={ramp(t, 0.2, 0.5)} />
      <TitleBar y={292} on={ramp(t, 0.1, 0.5)} size={46}>Էֆեկտն այնքան ամուր չէ</TitleBar>
      {panel(110, "Բնական ընտրություններ", ramp(t, m.real, 0.4), "19 փորձ՝ էֆեկտ չի գտնվել",
        <><Cup s={1.3} color={L.brush ?? L.air} line={L.headLine} />{photo}{card}</>)}
      {panel(570, "Այլ փորձեր՝ միայն թվեր", ramp(t, m.numbers, 0.4), "ավելի հաճախ է երևում",
        <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>{tag("գին")}{tag("%")}</div>)}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 960, textAlign: "center", opacity: ramp(t, m.notAll, 0.4) }}>
        <span style={{ fontFamily: FONT, fontSize: 36, fontWeight: 850, color: L.ink }}>բայց ոչ միշտ</span>
      </div>
    </Bg>
  );
};

const Takeaway: React.FC = () => {
  const t = useT();
  const L = useLook();
  return (
    <Bg>
      <Bucket cx={330} bottom={760} size={2} opacity={ramp(t, 0.2, 0.5)} base={170} />
      <svg width="280" height="210" viewBox="0 0 200 150" style={{ position: "absolute", left: 560, top: 480, opacity: ramp(t, 0.5, 0.5), transform: `rotate(${3 * Math.sin(t * 2)}deg)` }}>
        <rect x="10" y="20" width="180" height="120" rx="18" fill="#B97D55" stroke={L.headLine} strokeWidth="6" />
        <rect x="120" y="55" width="70" height="50" rx="12" fill="#D9A273" stroke={L.headLine} strokeWidth="5" />
        <circle cx="145" cy="80" r="9" fill={L.hot} />
      </svg>
      <TitleBar y={860} on={ramp(t, 0.4, 0.6)} size={46} lines={2}>Ինձ որքա՞ն է պետք, և որքա՞ն եմ <span style={{ color: L.hot }}>պատրաստ վճարել</span></TitleBar>
    </Bg>
  );
};

type G = { keys: string[]; render: (dur: number) => React.ReactNode };
const GROUPS: G[] = [
  { keys: ["hook", "choice", "medium", "gift", "name"], render: () => {
    const g0 = S.beat("hook").start;
    return <Popcorn m={{
      choice: rel(g0, S.beat("choice").start), ask: rel(g0, S.at("choice", "Դու")), medium: rel(g0, S.beat("medium").start),
      gift: rel(g0, S.beat("gift").start), name: rel(g0, S.beat("name").start), pure: rel(g0, S.at("name", "Ամենամաքուր")),
    }} />;
  } },
  { keys: ["economist"], render: () => {
    const g0 = S.beat("economist").start;
    return <Magazine m={{ offers: rel(g0, S.at("economist", "Միայն")), students: rel(g0, S.at("economist", "Ուսանողների")), removed: rel(g0, S.at("economist", "Հետո")) }} />;
  } },
  { keys: ["why"], render: () => {
    const g0 = S.beat("why").start;
    return <Why m={{ easy: rel(g0, S.at("why", "Գինն")), hard: rel(g0, S.at("why", "արժե")) }} />;
  } },
  { keys: ["everywhere"], render: () => {
    const g0 = S.beat("everywhere").start;
    return <Everywhere m={{ coffee: rel(g0, S.at("everywhere", "սուրճի")), phone: rel(g0, S.at("everywhere", "բջջային")), subs: rel(g0, S.at("everywhere", "ֆիլմերի")) }} />;
  } },
  { keys: ["limits"], render: () => {
    const g0 = S.beat("limits").start;
    return <Limits m={{ real: rel(g0, S.at("limits", "Հետազոտողների")), numbers: rel(g0, S.at("limits", "Իսկ")), notAll: rel(g0, S.at("limits", "ոչ")) }} />;
  } },
  { keys: ["takeaway"], render: () => <Takeaway /> },
];

export const Decoy: React.FC<{ look: string }> = ({ look }) => {
  const L = lookOf(look);
  return (
    <LookCtx.Provider value={L}>
      <AbsoluteFill style={{ background: L.bg }}>
        {GROUPS.map((g) => {
          const from = Math.round(S.beat(g.keys[0]).start * DECOY_FPS);
          const len = Math.round(S.slotEnd(g.keys[g.keys.length - 1], TAIL_S) * DECOY_FPS) - from;
          return (
            <Sequence key={g.keys[0]} name={g.keys.join("+")} from={from} durationInFrames={len}>
              {g.render(len / DECOY_FPS)}
            </Sequence>
          );
        })}
        <Sequence from={Math.round(EC.from * DECOY_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
        <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={L} />
        <Audio src={staticFile(`decoy_popcorn/${S.audio}`)} />
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
