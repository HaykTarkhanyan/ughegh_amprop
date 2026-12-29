// A social comment as a screenshot: an invented app (no real platform's logo, colours or layout), an invented person. The photo of the post is whatever is passed as children
// (a Studio scene; its picture centre, y 800, lands in the middle of the photo). The text is set as it is given, letter for letter: Latin transliteration stays Latin.
// `PhoneScreen` shrinks the whole screen onto a phone in the scene below: k 0 = full frame, 1 = `w` px wide with its middle on (x, y). First used in snow_quiet.
import React from "react";
import { random } from "remotion";
import { FONT, lerp } from "../../theme";
import { clamp01 } from "../kit3";
import { ramp } from "../StudioShort";

const INK = "#2E2933", DIM = "#8B8494", ROSE = "#E5487D", LINE = "#E7E3EA";
const HEART = "M0 13C-17 -2 -14 -18 0 -9C14 -18 17 -2 0 13Z";
const Flake: React.FC<{ c?: string }> = ({ c = "#5AA9DC" }) => <g stroke={c} strokeWidth={4.5} strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -20V20M-6 -14L0 -8L6 -14M-6 14L0 8L6 14" fill="none" /></g>)}</g>;

/** a made-up girl: long dark hair, big sunglasses, red lips, gold hoops, a white fur collar */
export const GlamAvatar: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ display: "block", flex: "none" }}>
    <defs><clipPath id="glam"><circle r={54} /></clipPath></defs>
    <circle r={59} fill={ROSE} /><circle r={55.5} fill="#FFFFFF" />
    <g clipPath="url(#glam)">
      <rect x={-60} y={-60} width={120} height={120} fill="#CFE5F4" />
      <path d="M-34 60C-42 10 -38 -42 0 -44C38 -42 42 10 34 60Z" fill="#3A241D" />
      <path d="M-46 62C-44 40 -24 34 0 34C24 34 44 40 46 62Z" fill="#F06BA8" />
      {[-30, -18, -6, 6, 18, 30].map((x, i) => <circle key={x} cx={x} cy={38 + (i % 2) * 2 - (Math.abs(x) < 10 ? -3 : 0)} r={9.5} fill="#FFFFFF" />)}
      <ellipse cy={-2} rx={24} ry={28} fill="#F4C7A1" />
      <path d="M-26 0C-28 -28 -14 -37 2 -36C18 -36 28 -26 26 0C22 -14 14 -22 4 -25C-6 -20 -20 -16 -26 0Z" fill="#3A241D" />
      <rect x={-22} y={-11} width={20} height={15} rx={6.5} fill="#2B2530" /><rect x={2} y={-11} width={20} height={15} rx={6.5} fill="#2B2530" /><path d="M-3 -6H3" stroke="#D9A93C" strokeWidth={3} />
      <path d="M-18 -7L-12 -7M6 -7L12 -7" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-9 14C-5 9 -2 11 0 12C2 11 5 9 9 14C5 20 -5 20 -9 14Z" fill="#D01F38" />
      {[-26, 26].map((x) => <circle key={x} cx={x} cy={13} r={6} fill="none" stroke="#E0A92E" strokeWidth={2.6} />)}
    </g>
  </svg>
);

const Dots: React.FC<{ w: number[]; y: number }> = ({ w, y }) => (
  <div style={{ position: "absolute", left: 70, top: y, display: "flex", gap: 26, alignItems: "center" }}>
    <div style={{ width: 84, height: 84, borderRadius: 42, background: "#675F85" }} />
    <div>{w.map((q, i) => <div key={i} style={{ width: q, height: i ? 26 : 22, borderRadius: 13, background: i ? "#675F85" : "#5C5478", marginTop: i ? 16 : 0 }} />)}</div>
  </div>
);

export type CommentP = { t: number; name: string; lines: string[]; place: string; ago: string; like: string; reply: string; shout?: number; children?: React.ReactNode };
/** t: seconds since the screen came up; shout: when the others join in (bubbles with snowflakes and exclamation marks over the photo) */
export const CommentScreen: React.FC<CommentP> = ({ t, name, lines, place, ago, like, reply, shout = 99, children }) => {
  const likes = Math.round(214 + 1100 * ramp(t, 0.35, 4)), beat = 1 + 0.16 * Math.max(0, Math.sin(t * 7.5)) * (t > 0.3 ? 1 : 0), caret = t % 0.9 < 0.5;
  const size = Math.min(92, 1560 / Math.max(...lines.map((l) => l.length)));
  return (
    <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FONT, color: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 70, top: 78, display: "flex", alignItems: "center", gap: 24 }}>
        <GlamAvatar size={104} />
        <div><div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>{name}</div><div style={{ fontSize: 32, fontWeight: 500, color: DIM, marginTop: 4 }}>{place}</div></div>
      </div>
      {/* the photo */}
      <div style={{ position: "absolute", left: 0, top: 210, width: 1080, height: 640, overflow: "hidden", background: "#DCE6F1" }}>
        <div style={{ position: "absolute", left: 0, top: 320 - 800, width: 1080, height: 1920 }}>{children}</div>
        {[[108, 118, 0], [800, 96, 1], [96, 420, 2], [812, 402, 3]].map(([x, y, i]) => {
          const q = clamp01((t - shout - 0.16 * i) / 0.22), s = q * (1 + 0.25 * Math.sin(Math.PI * q)), w = 3 * Math.sin((t - shout) * 21 + i * 2);
          return q <= 0 ? null : (
            <svg key={i} width={190} height={120} viewBox="-95 -60 190 120" style={{ position: "absolute", left: x - 10, top: y - 20, transform: `scale(${s}) rotate(${w}deg)`, overflow: "visible" }}>
              <path d={`M-58 -44H58Q82 -44 82 -20V12Q82 36 58 36H${i % 2 ? 50 : -30}L${i % 2 ? 62 : -62} 56L${i % 2 ? 22 : -58} 36Q-82 36 -82 12V-20Q-82 -44 -58 -44Z`} fill="#FFFFFF" />
              <g transform="translate(-42,-4)"><Flake /></g><g transform="translate(4,-4)">{i % 2 ? <path d={HEART} fill={ROSE} transform="scale(1.35)" /> : <Flake />}</g>
              <text x={48} y={16} textAnchor="middle" fontSize={56} fontWeight={900} fill={ROSE} style={{ fontFamily: FONT }}>!!</text>
            </svg>
          );
        })}
        {/* hearts going up */}
        <svg width={1080} height={640} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 9 }, (_, i) => { const u = ((t * 0.42 + random(`ch${i}`)) % 1), x = 965 + 34 * Math.sin(u * 7 + i * 2) - 60 * random(`cx${i}`); return <path key={i} d={HEART} fill={i % 3 ? ROSE : "#FFFFFF"} opacity={0.95 * Math.min(1, u * 6) * (1 - u) * 1.3} transform={`translate(${x.toFixed(1)},${(640 - 560 * u).toFixed(1)}) scale(${1.1 + 0.8 * random(`cs${i}`)})`} />; })}</svg>
      </div>
      {/* the comment */}
      <div style={{ position: "absolute", left: 40, width: 960, top: 876, height: 424, borderRadius: 44, background: "#F6EFF4", border: `4px solid ${LINE}`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 30, top: 22, display: "flex", alignItems: "center", gap: 22 }}>
          <GlamAvatar size={104} /><span style={{ fontSize: 46, fontWeight: 800 }}>{name}</span><span style={{ fontSize: 34, fontWeight: 500, color: DIM }}>{ago}</span>
        </div>
        <div style={{ position: "absolute", left: 34, top: 140, whiteSpace: "pre" }}>
          {lines.map((l, i) => <div key={i} style={{ fontSize: size, fontWeight: 800, lineHeight: 1.2, letterSpacing: -0.5 }}>{l}{i === lines.length - 1 ? <span style={{ display: "inline-block", width: 7, height: size * 0.86, marginLeft: 10, verticalAlign: "-0.12em", background: ROSE, opacity: caret ? 1 : 0 }} /> : null}</div>)}
        </div>
        <div style={{ position: "absolute", left: 36, right: 40, bottom: 20, display: "flex", alignItems: "center", gap: 40, fontSize: 34, fontWeight: 700, color: DIM }}>
          <span style={{ color: ROSE }}>{like}</span><span>{reply}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14, color: INK, fontVariantNumeric: "tabular-nums" }}><svg width={46} height={42} viewBox="-20 -20 40 38" style={{ transform: `scale(${beat})` }}><path d={HEART} fill={ROSE} /></svg>{likes}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1318, bottom: 0, background: "#4B4464" }}><Dots w={[210, 560]} y={250} /><Dots w={[170, 430]} y={400} /></div>
    </div>
  );
};

/** the screen shrinks onto a phone: from the full frame to `w` px wide with its middle on (x, y) */
export const PhoneScreen: React.FC<{ k: number; x: number; y: number; w: number; rot?: number; children: React.ReactNode }> = ({ k, x, y, w, rot = 0, children }) => {
  const e = clamp01(k), s = Math.exp(lerp(0, Math.log(w / 1080), e)), m = (1 - s) / (1 - w / 1080); // m: the middle travels with the size, so the way in looks straight
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${(x - 540) * m}px, ${(y - 960) * m}px) rotate(${rot * e}deg) scale(${s})`, transformOrigin: "540px 960px" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 120 * Math.min(1, e * 6), overflow: "hidden", boxShadow: e > 0.01 ? `0 0 0 ${46 * Math.min(1, e * 4)}px #2B2A3A` : undefined }}>{children}</div>
    </div>
  );
};
