// Shared pieces for the Shorts in the new looks (looks.ts; Hayk 2026-12-05: the paper look for the whole series, each
// Short converted when it is next worked on). Everything reads its colours from the current look (useLook).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, easeOut, lerp, pop, ramp } from "../theme";
import { useLook } from "./looks";

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
export const rel = (g0: number, x: number) => Math.max(0, x - g0);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// the frame background of the current look (grid and vignette included)
export const Bg: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const L = useLook();
  return (
    <AbsoluteFill style={{ background: L.bg }}>
      {L.grid ? <AbsoluteFill style={{ backgroundImage: L.grid, backgroundSize: "60px 60px", backgroundPosition: "30px 30px" }} /> : null}
      {children}
      {L.vignette ? <AbsoluteFill style={{ background: L.vignette, pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};

// SVG filter for the hand-drawn look: lines wobble and "boil". The noise changes every 8 frames (~4 times a second)
// and the wobble is drawn at 60% of `amount`: at every 5 frames and full strength the white shapes looked like they
// flashed (Hayk on decoy v2, 2026-12-05: "the flashing ... are too much sometimes, dial it down").
export const Rough: React.FC<{ id: string; amount?: number }> = ({ id, amount = 5 }) => {
  const frame = useCurrentFrame();
  return (
    <defs>
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={Math.floor(frame / 8) % 4} />
        <feDisplacementMap in="SourceGraphic" scale={amount * 0.6} />
      </filter>
    </defs>
  );
};
// the filter attribute for a group, when the look is hand-drawn
export const useRough = (id: string) => (useLook().rough ? `url(#${id})` : undefined);

// a label centred on x, in the look's colours
export const Lbl: React.FC<{ text: React.ReactNode; x: number; y: number; size?: number; color?: string; weight?: number; opacity?: number; width?: number }> = ({ text, x, y, size = 34, color, weight = 700, opacity = 1, width = 760 }) => {
  const L = useLook();
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, textAlign: "center", fontFamily: FONT, fontSize: size, fontWeight: weight, color: color ?? L.ink, opacity, lineHeight: 1.2, textShadow: L.labelShadow }}>{text}</div>
  );
};

// a title; in the paper look it sits on a mint brush stroke that paints in, as on the channel banner
export const TitleBar: React.FC<{ children: React.ReactNode; y: number; size?: number; on: number; brush?: string; lines?: number }> = ({ children, y, size = 56, on, brush, lines = 1 }) => {
  const L = useLook();
  const fill = brush ?? L.brush;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, textAlign: "center", opacity: clamp01(on * 1.5), transform: `translateY(${(1 - clamp01(on)) * 20}px)` }}>
      {fill ? (
        <svg width={860} height={size * (0.7 + 1.2 * lines)} viewBox={`0 0 860 ${size * (0.7 + 1.2 * lines)}`} style={{ position: "absolute", left: 20, top: -size * 0.32, overflow: "visible" }}>
          <Rough id="kit-brush" amount={14} />
          <rect x={30} y={size * 0.2} width={800 * clamp01(on * 1.2)} height={size * (0.25 + 1.2 * lines)} rx={size * 0.6} fill={fill} filter="url(#kit-brush)" />
        </svg>
      ) : null}
      <div style={{ position: "relative", fontFamily: FONT, fontSize: size, fontWeight: 850, color: L.ink, lineHeight: 1.2, textShadow: L.labelShadow }}>{children}</div>
    </div>
  );
};

// the source of a fact, small at the top of the safe area (a beat's screen_small)
export const SourceLine: React.FC<{ text?: string; on: number; y?: number }> = ({ text, on, y = 232 }) =>
  text ? <SourceText text={text} on={on} y={y} /> : null;
const SourceText: React.FC<{ text: string; on: number; y: number }> = ({ text, on, y }) => {
  const L = useLook();
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, textAlign: "center", fontFamily: FONT, fontSize: 26, fontWeight: 650, color: L.dim, opacity: on }}>
      <span style={{ padding: "6px 16px", borderRadius: 14, border: `2px solid ${L.faint}` }}>{text}</span>
    </div>
  );
};

// People. hair: 0 you (spiky), 1 curls, 2 bun, 3 short; mood: cringe and surprise 0..1 (else a smile, `smile` 0..1
// makes it wider); nod: 0..1 bobs the head; look: -1..1 turns the eyes. size is the drawn width in px.
const HAIR_COLOURS = ["#2E2933", "#7A4A2A", "#C8642B", "#3B2F2A"];
const SKINS = ["#F7CBA6", "#E0A47A", "#F5D3B5", "#B97D55"];
export const Face: React.FC<{ x: number; y: number; size?: number; hair?: number; skin?: number; cringe?: number; surprise?: number; smile?: number; nod?: number; look?: number; opacity?: number; headphones?: number }> = ({ x, y, size = 220, hair = 0, skin = 0, cringe = 0, surprise = 0, smile = 0.5, nod = 0, look = 0, opacity = 1, headphones = 0 }) => {
  const L = useLook();
  const t = useT();
  const rough = useRough("kit-rough-face");
  const shake = cringe > 0.5 ? Math.sin(t * 40) * 2 * cringe : 0;
  const bob = nod * 8 * Math.abs(Math.sin(t * 5));
  const hc = HAIR_COLOURS[hair % HAIR_COLOURS.length];
  const sk = SKINS[skin % SKINS.length];
  const ex = 8 * look;
  const hairPath = [
    "M 20 92 C 16 52 40 22 70 18 L 76 2 L 92 15 L 104 0 L 116 15 L 132 4 L 136 21 C 168 32 186 60 180 94 C 160 70 130 62 100 62 C 70 62 40 70 20 92 Z",
    "",
    "M 18 100 C 14 50 52 18 100 18 C 148 18 186 50 182 100 C 168 76 140 60 100 60 C 60 60 32 76 18 100 Z",
    "M 22 84 C 30 40 64 20 100 20 C 136 20 170 40 178 84 C 150 66 126 58 100 58 C 74 58 50 66 22 84 Z",
  ][hair % 4];
  return (
    <svg width={size} height={size} viewBox="-10 -30 220 240" style={{ position: "absolute", left: x + shake, top: y - bob, overflow: "visible", opacity }}>
      <Rough id="kit-rough-face" amount={4} />
      <g filter={rough}>
        {hair === 2 ? <circle cx="100" cy="6" r="26" fill={hc} stroke={L.headLine} strokeWidth={L.lineW * 0.6} /> : null}
        <circle cx="100" cy="100" r="86" fill={sk} stroke={L.headLine} strokeWidth={L.lineW} />
        {hair === 1 ? [20, 46, 74, 100, 126, 154, 180].map((cx, k) => <circle key={k} cx={cx} cy={58 - 34 * Math.sin((Math.PI * (cx - 20)) / 160)} r={22} fill={hc} />) : <path d={hairPath} fill={hc} />}
        {/* brows */}
        <path d={`M 52 ${72 - 10 * surprise + 6 * cringe} l 30 ${-6 * cringe - 2} M 148 ${72 - 10 * surprise + 6 * cringe} l -30 ${-6 * cringe - 2}`} stroke={L.headLine} strokeWidth="7" strokeLinecap="round" />
        {/* eyes */}
        {cringe > 0.5 ? (
          <path d="M 56 90 L 80 100 L 56 110 M 144 90 L 120 100 L 144 110" fill="none" stroke={L.headLine} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <>
            <ellipse cx={70 + ex} cy="100" rx={8 + 4 * surprise} ry={9 + 6 * surprise} fill={L.headLine} />
            <ellipse cx={130 + ex} cy="100" rx={8 + 4 * surprise} ry={9 + 6 * surprise} fill={L.headLine} />
          </>
        )}
        {/* mouth */}
        {surprise > 0.4 ? (
          <ellipse cx="100" cy="146" rx={12 + 6 * surprise} ry={14 + 8 * surprise} fill={L.headLine} />
        ) : cringe > 0.5 ? (
          <path d="M 62 142 q 9 -10 18 0 q 9 10 18 0 q 9 -10 18 0 q 9 10 18 0" fill="none" stroke={L.headLine} strokeWidth="7" strokeLinecap="round" />
        ) : (
          <path d={`M ${70 - 8 * smile} 138 q ${30 + 8 * smile} ${10 + 22 * smile - 30 * cringe} ${60 + 16 * smile} 0`} fill="none" stroke={L.headLine} strokeWidth="7" strokeLinecap="round" />
        )}
        <circle cx="50" cy="128" r="12" fill={L.bone} opacity={0.25 + 0.25 * cringe} />
        <circle cx="150" cy="128" r="12" fill={L.bone} opacity={0.25 + 0.25 * cringe} />
        {headphones > 0 ? (
          <g opacity={headphones} transform={`translate(0 ${(1 - headphones) * -40})`}>
            <path d="M 14 104 C 10 20 190 20 186 104" fill="none" stroke={L.headLine} strokeWidth="12" strokeLinecap="round" />
            <rect x="0" y="86" width="30" height="56" rx="12" fill={L.air} stroke={L.headLine} strokeWidth={L.lineW * 0.8} />
            <rect x="170" y="86" width="30" height="56" rx="12" fill={L.air} stroke={L.headLine} strokeWidth={L.lineW * 0.8} />
          </g>
        ) : null}
      </g>
      {/* sweat drop */}
      <path d="M 170 50 q 10 16 0 24 q -10 -8 0 -24 Z" fill={L.air} opacity={clamp01(cringe * 2 - 1)} transform={`translate(0 ${6 * clamp01(cringe * 2 - 1)})`} />
      {/* surprise burst */}
      {surprise > 0.05 ? [0, 1, 2, 3, 4].map((k) => {
        const a = (-150 + k * 30) * (Math.PI / 180);
        const r0 = 100 + 6 * surprise, r1 = r0 + 26 * surprise;
        return <line key={k} x1={100 + r0 * Math.cos(a)} y1={100 + r0 * Math.sin(a)} x2={100 + r1 * Math.cos(a)} y2={100 + r1 * Math.sin(a)} stroke={L.hot} strokeWidth="7" strokeLinecap="round" opacity={surprise} />;
      }) : null}
    </svg>
  );
};

// a speech / thought bubble with a tail towards (tx, ty) relative to its own box
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; on: number; tail?: "left" | "right" | "down"; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, on, tail = "left", border, children }) => {
  const L = useLook();
  const rough = useRough("kit-rough-bubble");
  const tp = tail === "left" ? `M 40 ${h - 30} L -30 ${h + 30} L 90 ${h - 6}` : tail === "right" ? `M ${w - 40} ${h - 30} L ${w + 30} ${h + 30} L ${w - 90} ${h - 6}` : `M ${w / 2 - 40} ${h - 4} L ${w / 2} ${h + 50} L ${w / 2 + 40} ${h - 4}`;
  const k = clamp01(on);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: clamp01(on * 2), transform: `scale(${lerp(0.7, 1, k)})`, transformOrigin: tail === "right" ? "100% 100%" : tail === "down" ? "50% 100%" : "0% 100%" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <Rough id="kit-rough-bubble" amount={6} />
        <g filter={rough}>
          <path d={tp} fill={L.panel} stroke={border ?? L.headLine} strokeWidth={L.lineW} strokeLinejoin="round" />
          <rect x={0} y={0} width={w} height={h} rx={36} fill={L.panel} stroke={border ?? L.headLine} strokeWidth={L.lineW} />
          <path d={tp} fill={L.panel} stroke="none" transform="translate(0 -6)" />
        </g>
      </svg>
      <div style={{ position: "relative", width: w, height: h }}>{children}</div>
    </div>
  );
};

// The end card (Hayk on yawning, 2026-12-05: "a small reminder for subscribing maybe the brain mascot from logo quickly
// comes up and hits the subscribe"): the logo's brain pops up from the bottom, leans over and taps the button, which
// turns into "subscribed" with a few sparks. Starts at `from` (seconds in the current Sequence) and needs ~2.2 s.
export const SubscribeEnd: React.FC<{ from: number }> = ({ from }) => {
  const t = useT();
  const L = useLook();
  if (t < from) return null;
  const up = Math.min(1.08, pop(t, from, 8, 0.55));
  const lean = ramp(t, from + 0.75, 0.3, easeOut) * (1 - ramp(t, from + 1.25, 0.4));
  const press = ramp(t, from + 1.0, 0.08) * (1 - ramp(t, from + 1.15, 0.15));
  const done = t >= from + 1.1;
  const spark = ramp(t, from + 1.1, 0.6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img src={staticFile("brand/mascot.png")} style={{ position: "absolute", left: lerp(120, 170, lean), top: lerp(1560, 1110, Math.min(1, up)), width: 300, transform: `rotate(${lerp(-4, 16, lean)}deg)`, transformOrigin: "50% 90%" }} />
      <div style={{ position: "absolute", left: 420, top: 1250, opacity: clamp01(up * 2), transform: `scale(${(0.7 + 0.3 * Math.min(1, up)) * (1 - 0.1 * press)})`, transformOrigin: "0% 50%" }}>
        <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 44, background: done ? L.panel : L.bone, border: `${L.lineW}px solid ${done ? L.faint : L.headLine}`, color: done ? L.dim : "#FFFFFF", fontFamily: FONT, fontSize: 42, fontWeight: 900, whiteSpace: "nowrap" }}>
          {done ? "✓ Բաժանորդագրված" : "Բաժանորդագրվիր"}
        </span>
        {[0, 1, 2, 3, 4].map((k) => {
          const a = (-150 + k * 30) * (Math.PI / 180);
          return <span key={k} style={{ position: "absolute", left: 40 + Math.cos(a) * (30 + 50 * spark), top: 40 + Math.sin(a) * (30 + 50 * spark), width: 12, height: 12, borderRadius: 6, background: L.hot, opacity: spark > 0 ? 1 - spark : 0 }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};
