// Building blocks shared by the zero-knowledge scenes: background, labels, bubbles, icons, the halving bar.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, groupDigits, lerp, pop, ramp } from "../theme";

// plain: no fill and no vignette, for a scene drawn inside another frame (the 9:16 Short shows Waldo scaled)
export const Backdrop: React.FC<{ glow?: string; plain?: boolean; children?: React.ReactNode }> = ({ glow = "rgba(242,168,0,0.07)", plain = false, children }) => plain ? (
  <AbsoluteFill>{children}</AbsoluteFill>
) : (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 42%, ${glow}, transparent 70%), linear-gradient(180deg, ${C.bg2}, ${C.bg})` }}>
    {children}
    {/* soft vignette */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55))", pointerEvents: "none" }} />
  </AbsoluteFill>
);

// A cartoon face in a ring, for the people in the scenes (Hayk, 2026-12-04: "use some fun avatars instead of boring
// profile pic"). you: spiky dark hair, orange shirt; friend: curly hair and glasses, blue shirt; her: a bun and long
// hair, blue shirt. None wears the orange cap of the person to find. glance (0-1) turns the eyes to the side.
export type FaceKind = "you" | "friend" | "her";
export const FunFace: React.FC<{ kind: FaceKind; size: number; ring: string; glance?: number }> = ({ kind, size, ring, glance = 0 }) => {
  const skin = kind === "you" ? "#F1C27D" : kind === "friend" ? "#C68642" : "#E0AC69";
  const hair = kind === "you" ? "#2A2117" : kind === "friend" ? "#5A3A1E" : "#8B3A1A";
  const shirt = kind === "you" ? C.orange : C.blue;
  const px = glance * 3.4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs><clipPath id={`face-${kind}`}><circle cx="50" cy="50" r="46" /></clipPath></defs>
      <circle cx="50" cy="50" r="46" fill="rgba(255,255,255,0.06)" />
      <g clipPath={`url(#face-${kind})`}>
        {kind === "her" ? <path d="M 26 46 Q 22 84 32 98 L 68 98 Q 78 84 74 46 Z" fill={hair} /> : null}
        <path d="M 14 102 Q 16 75 50 73 Q 84 75 86 102 Z" fill={shirt} />
        <rect x="43" y="60" width="14" height="15" rx="5" fill={skin} />
        <circle cx="29" cy="49" r="4.5" fill={skin} />
        <circle cx="71" cy="49" r="4.5" fill={skin} />
        <ellipse cx="50" cy="47" rx="21" ry="23" fill={skin} />
        {kind === "you" ? <path d="M 28 44 Q 25 23 41 21 L 45 12 L 51 19 L 58 11 L 61 20 Q 77 22 72 44 Q 66 31 50 32 Q 35 31 28 44 Z" fill={hair} /> : null}
        {kind === "friend" ? [[31, 35, 8], [37, 27, 8], [45, 23, 8.5], [55, 23, 8.5], [63, 27, 8], [69, 35, 8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={hair} />) : null}
        {kind === "her" ? <g><circle cx="50" cy="16" r="8.5" fill={hair} /><path d="M 29 46 Q 27 22 50 22 Q 73 22 71 46 Q 63 33 50 34 Q 37 33 29 46 Z" fill={hair} /></g> : null}
        <path d="M 37 40 Q 42 37 46 40" fill="none" stroke="#2A2117" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 54 40 Q 58 37 63 40" fill="none" stroke="#2A2117" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx={42 + px} cy="47" rx="2.7" ry="3.3" fill="#1A1A1A" />
        <ellipse cx={58 + px} cy="47" rx="2.7" ry="3.3" fill="#1A1A1A" />
        <circle cx={43 + px} cy="46" r="0.9" fill="#fff" />
        <circle cx={59 + px} cy="46" r="0.9" fill="#fff" />
        {kind === "friend" ? <g fill="none" stroke="#1A1A1A" strokeWidth="1.8"><circle cx="42" cy="47" r="6.5" /><circle cx="58" cy="47" r="6.5" /><path d="M 48.5 47 L 51.5 47" /></g> : null}
        <circle cx="36" cy="55" r="3.2" fill="#FF8A80" opacity="0.4" />
        <circle cx="64" cy="55" r="3.2" fill="#FF8A80" opacity="0.4" />
        {kind === "her"
          ? <path d="M 43 56 Q 50 64 57 56 Z" fill="#7A2E1E" />
          : <path d={kind === "you" ? "M 43 56 Q 50 62 57 56" : "M 44 58 Q 51 61 57 55"} fill="none" stroke="#7A2E1E" strokeWidth="2.2" strokeLinecap="round" />}
      </g>
      <circle cx="50" cy="50" r="46" fill="none" stroke={ring} strokeWidth="3" />
    </svg>
  );
};

// "≠" drawn, not typed: Noto Sans Armenian has no ≠, so the glyph came from a system font, a heavy one on Windows but
// a thin slanted one on the Debian render VM that ran into the next word (2026-12-04 final render). Size = the
// surrounding font size in px; sits on the text's middle like the glyph did.
const notEqualPaths = (color: string) => (
  <g stroke={color} strokeWidth="12" fill="none">
    <path d="M 4 30 H 58 M 4 52 H 58" />
    <path d="M 44 8 L 18 74" strokeLinecap="round" />
  </g>
);
export const NotEqual: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size * 0.62} height={size * 0.8} viewBox="0 0 62 80" style={{ display: "inline-block", verticalAlign: "middle", margin: `0 ${size * 0.08}px` }}>
    {notEqualPaths(color)}
  </svg>
);
// the same shape inside an SVG drawing, centred on (cx, cy); size as the font size it replaces
export const NotEqualMark: React.FC<{ cx: number; cy: number; size: number; color: string }> = ({ cx, cy, size, color }) => (
  <g transform={`translate(${cx - 0.31 * size} ${cy - 0.4 * size}) scale(${size / 100})`}>{notEqualPaths(color)}</g>
);

export const Label: React.FC<{
  text: string; x: number; y: number; size?: number; color?: string; weight?: number; opacity?: number;
  align?: "left" | "center" | "right"; width?: number;
}> = ({ text, x, y, size = 34, color = C.ink, weight = 600, opacity = 1, align = "center", width = 800 }) => {
  const left = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  return (
    <div style={{ position: "absolute", left, top: y, width, textAlign: align, fontFamily: FONT, fontSize: size, fontWeight: weight, color, opacity, lineHeight: 1.2 }}>
      {text}
    </div>
  );
};

// A speech bubble that pops in at t0; the tail points down-left or down-right.
export const Bubble: React.FC<{
  text: string; x: number; y: number; t: number; t0: number; tail?: "left" | "right" | "down"; accent?: string; size?: number; out?: number;
}> = ({ text, x, y, t, t0, tail = "left", accent = C.ink, size = 36, out }) => {
  const s = Math.min(1.08, pop(t, t0, 11, 0.5));
  const fade = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (t < t0 || fade <= 0) return null;
  const tailStyle: React.CSSProperties =
    tail === "down"
      ? { left: "50%", marginLeft: -14, bottom: -24, borderWidth: "24px 14px 0 14px", borderColor: `${accent} transparent transparent transparent` }
      : tail === "left"
        ? { left: 34, bottom: -22, borderWidth: "22px 22px 0 0", borderColor: `${accent} transparent transparent transparent` }
        : { right: 34, bottom: -22, borderWidth: "22px 0 0 22px", borderColor: `${accent} transparent transparent transparent` };
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: tail === "right" ? "85% 110%" : tail === "down" ? "50% 110%" : "15% 110%", opacity: fade }}>
      <div style={{ position: "relative", background: accent, color: C.bg, fontFamily: FONT, fontWeight: 700, fontSize: size, padding: "16px 30px", borderRadius: 30, whiteSpace: "nowrap", boxShadow: "0 12px 40px rgba(0,0,0,0.45)" }}>
        {text}
        <div style={{ position: "absolute", width: 0, height: 0, borderStyle: "solid", ...tailStyle }} />
      </div>
    </div>
  );
};

export const CheckMark: React.FC<{ size: number; color?: string; progress?: number }> = ({ size, color = C.orange, progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="7" opacity={0.35} />
    <path d="M28 52 L44 67 L74 35" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="70" strokeDashoffset={70 * (1 - progress)} />
  </svg>
);

export const CrossMark: React.FC<{ size: number; color?: string; progress?: number }> = ({ size, color = C.red, progress = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="7" opacity={0.35} />
    <path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
      strokeDasharray="110" strokeDashoffset={110 * (1 - progress)} />
  </svg>
);

export const EyeIcon: React.FC<{ size: number; color?: string; closed?: boolean }> = ({ size, color = C.ink, closed }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62">
    {closed ? (
      <>
        <path d="M6 22 Q50 58 94 22" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
        {[18, 34, 50, 66, 82].map((x, i) => (
          <line key={i} x1={x} y1={35 + (i === 0 || i === 4 ? -4 : 2)} x2={x + (x - 50) * 0.12} y2={49 + (i === 0 || i === 4 ? -6 : 0)} stroke={color} strokeWidth="6" strokeLinecap="round" />
        ))}
      </>
    ) : (
      <>
        <path d="M4 31 Q50 -12 96 31 Q50 74 4 31 Z" fill="none" stroke={color} strokeWidth="7" strokeLinejoin="round" />
        <circle cx="50" cy="31" r="14" fill={color} />
      </>
    )}
  </svg>
);

// Rounds strip + the "just luck" bar that halves every round, with the odds written out.
export const HalvingBar: React.FC<{
  x: number; y: number; width: number; rounds: number; total?: number; opacity?: number; label: string; roundWord: string; dots?: boolean;
}> = ({ x, y, width, rounds, total = 20, opacity = 1, label, roundWord, dots = true }) => {
  const k = Math.floor(rounds);
  const frac = rounds - k;
  const shown = Math.pow(2, -(k + Math.min(1, frac * 1.6)));
  const denom = Math.pow(2, k);
  const dot = (width - (total - 1) * 8) / total;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, opacity, fontFamily: FONT, color: C.ink }}>
      <div style={{ display: dots ? "flex" : "none", gap: 8, marginBottom: 26 }}>
        {Array.from({ length: total }, (_, i) => {
          const on = i < k;
          const p = on ? 1 : i === k ? frac : 0;
          return (
            <div key={i} style={{ width: dot, height: dot, borderRadius: "50%", border: `3px solid ${on ? C.orange : C.grey}`, background: on ? C.orange : "transparent", transform: `scale(${on ? 1 : lerp(1, 1.12, p)})`, boxShadow: on ? "0 0 14px rgba(242,168,0,0.55)" : "none" }} />
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: C.dim }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 600, color: C.dim }}>{roundWord} {Math.min(k, total)} / {total}</div>
      </div>
      <div style={{ position: "relative", height: 34, borderRadius: 17, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${shown * 100}%`, minWidth: 6, borderRadius: 17, background: `linear-gradient(90deg, ${C.red}, #FF7A5C)`, boxShadow: "0 0 18px rgba(232,56,61,0.6)" }} />
      </div>
      <div style={{ marginTop: 14, fontSize: 64, fontWeight: 800, letterSpacing: 1, fontVariantNumeric: "tabular-nums" }}>
        1 / {groupDigits(denom)}
      </div>
    </div>
  );
};
