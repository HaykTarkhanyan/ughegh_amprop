// Shared pieces for the Shorts in the new looks (looks.ts; Hayk 2026-12-05: the paper look for the whole series, each
// Short converted when it is next worked on). Everything reads its colours from the current look (useLook).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, easeOut, lerp, pop, ramp } from "../theme";
import { useLook } from "./looks";
import { Sfx } from "./sfx";
import { tr } from "../lang";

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

// The end card (DECISIONS #39). Hayk on yawning, 2026-12-05: "a small reminder for subscribing maybe the brain mascot
// from logo quickly comes up and hits the subscribe", then on v2: "maybe it also goes and presses like as well, u can
// move it to where the actual like button would be sitting likely". The logo's brain pops up at the bottom left, taps
// «Բաժանորդագրվիր» (it turns into «✓ Բաժանորդագրված» with sparks), hops to the right edge where the platforms put the
// like button (about x 985, y 1140 on a 1080 x 1920 frame; TikTok, YouTube and Instagram differ by ~100 px), taps
// there and a heart pops. `from` is in seconds of the current Sequence; it needs END_CARD_S.
export const END_CARD_S = 3.8;
export const LIKE_AT = { x: 985, y: 1140 };
// when the card starts (0.6 s after the last spoken word), when the last caption must be gone, and the video's length
export const endCardTiming = (beats: { words: { end: number }[] }[]) => {
  const last = beats[beats.length - 1];
  const lastEnd = last.words[last.words.length - 1].end;
  const from = lastEnd + 0.6;
  return { from, captionsEnd: from + 0.3, total: from + END_CARD_S };
};
const HEART = "M 0 12 C -16 -2 -14 -18 0 -10 C 14 -18 16 -2 0 12 Z";
export const SubscribeEnd: React.FC<{ from: number }> = ({ from }) => {
  const t = useT();
  const L = useLook();
  if (t < from) return null;
  const k = t - from;
  const up = Math.min(1.08, pop(t, from, 8, 0.55));
  const lean1 = ramp(k, 0.7, 0.3, easeOut) * (1 - ramp(k, 1.2, 0.3));
  const press1 = ramp(k, 0.95, 0.08) * (1 - ramp(k, 1.1, 0.15));
  const done = k >= 1.05;
  const spark = ramp(k, 1.05, 0.6);
  const hop = ramp(k, 1.5, 0.75, (x) => x); // to the like button
  const arc = Math.sin(Math.PI * hop) * 180;
  const lean2 = ramp(k, 2.3, 0.25, easeOut) * (1 - ramp(k, 2.75, 0.3));
  const liked = ramp(k, 2.5, 0.5);
  const wave = k > 3.0 ? Math.sin((k - 3.0) * 12) * 6 : 0;
  // the mascot image is 300 px wide; its raised right hand sits at about (280, 98) in it
  const mx = lerp(lerp(120, 170, lean1), LIKE_AT.x - 300, hop) + 30 * lean2;
  const my = lerp(lerp(1560, 1110, Math.min(1, up)), LIKE_AT.y - 70, hop) - arc + 10 * lean2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* its sounds: pops up, presses Subscribe, the button confirms, hops, taps like, the heart (times as above) */}
      <Sfx cues={[{ t: from + 0.05, name: "pop" }, { t: from + 0.95, name: "click" }, { t: from + 1.05, name: "ding" },
        { t: from + 1.5, name: "swish" }, { t: from + 2.42, name: "click" }, { t: from + 2.5, name: "chime" }]} />
      <div style={{ position: "absolute", left: 420, top: 1250, opacity: clamp01(up * 2) * (1 - ramp(k, 1.9, 0.4)), transform: `scale(${(0.7 + 0.3 * Math.min(1, up)) * (1 - 0.1 * press1)})`, transformOrigin: "0% 50%" }}>
        <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 44, background: done ? L.panel : L.bone, border: `${L.lineW}px solid ${done ? L.faint : L.headLine}`, color: done ? L.dim : "#FFFFFF", fontFamily: FONT, fontSize: 42, fontWeight: 900, whiteSpace: "nowrap" }}>
          {tr(done ? "✓ Բաժանորդագրված" : "Բաժանորդագրվիր")}
        </span>
        {[0, 1, 2, 3, 4].map((j) => {
          const a = (-150 + j * 30) * (Math.PI / 180);
          return <span key={j} style={{ position: "absolute", left: 40 + Math.cos(a) * (30 + 50 * spark), top: 40 + Math.sin(a) * (30 + 50 * spark), width: 12, height: 12, borderRadius: 6, background: L.hot, opacity: spark > 0 ? 1 - spark : 0 }} />;
        })}
      </div>
      {/* the like: a heart that pops where the platform's like button sits, and a few small ones floating up */}
      {liked > 0 ? (
        <svg width={300} height={400} viewBox="-150 -300 300 400" style={{ position: "absolute", left: LIKE_AT.x - 150, top: LIKE_AT.y - 300, overflow: "visible" }}>
          <path d={HEART} fill={L.bone} stroke={L.headLine} strokeWidth={2.5} transform={`scale(${3.4 * Math.min(1.15, pop(k, 2.5, 10, 0.45))})`} opacity={1 - ramp(k, 3.2, 0.5)} />
          {[0, 1, 2].map((j) => {
            const f = ramp(k, 2.6 + j * 0.12, 0.9, (x) => x);
            return <path key={j} d={HEART} fill={L.bone} transform={`translate(${(j - 1) * 40 + 10 * Math.sin(f * 6 + j)} ${-60 - 180 * f}) scale(${1.1 - 0.4 * f})`} opacity={f > 0 ? 1 - f : 0} />;
          })}
        </svg>
      ) : null}
      {/* on a dark look (chalk) the mascot's dark lines and legs vanish into the board: a light sticker edge around it */}
      <Img src={staticFile("brand/mascot.png")} style={{ position: "absolute", left: mx, top: my, width: 300, transform: `rotate(${lerp(-4, 16, Math.max(lean1, lean2)) + wave}deg)`, transformOrigin: "50% 90%", filter: L.sticker ? [[4, 0], [-4, 0], [0, 4], [0, -4]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${L.sticker})`).join(" ") : undefined }} />
    </AbsoluteFill>
  );
};

// A head in profile, facing right, in a 620 x 600 box (centre about (344, 326)): the round skull, brow, nose, lips,
// chin and neck redrawn for own_voice after "the head figure looks a bit deformed" (2026-12-05); reused by yawning.
export const HEAD_PATH = "M 232 560 C 232 520 228 492 214 470 C 160 420 120 350 128 270 C 138 170 222 98 330 92 C 430 86 498 146 510 226 C 512 244 514 256 520 268 L 556 318 C 560 326 554 332 546 332 L 526 334 C 530 344 532 354 524 362 C 530 368 532 378 526 386 C 522 396 524 410 516 424 C 506 446 486 458 460 462 C 440 466 424 474 414 490 L 404 560 Z";
export const ProfileHead: React.FC<{ eyeOpen?: number }> = ({ eyeOpen = 1 }) => {
  const L = useLook();
  const ex = 300, ey = 292;
  return (
    <g>
      <path d={HEAD_PATH} fill={L.head} stroke={L.headLine} strokeWidth={L.lineW} strokeLinejoin="round" />
      <ellipse cx={452} cy={238} rx={10} ry={12 * eyeOpen} fill={L.headLine} />
      <path d="M 432 206 Q 452 196 474 204" fill="none" stroke={L.headLine} strokeWidth={L.lineW} strokeLinecap="round" />
      <path d={`M ${ex - 16} ${ey - 38} C ${ex + 30} ${ey - 52} ${ex + 38} ${ey + 30} ${ex - 4} ${ey + 42} C ${ex - 18} ${ey + 44} ${ex - 20} ${ey + 30} ${ex - 10} ${ey + 24}`} fill={L.head} stroke={L.headLine} strokeWidth={L.lineW} strokeLinecap="round" />
      <path d="M 506 378 Q 514 382 522 376" fill="none" stroke={L.headLine} strokeWidth={L.lineW * 0.8} strokeLinecap="round" />
    </g>
  );
};
