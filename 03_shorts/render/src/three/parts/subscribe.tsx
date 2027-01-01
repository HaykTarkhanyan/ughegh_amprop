// The subscribe card that plays over the last words (DECISIONS #104; Aik, 1 January 2027: "maybe we make the sucscribe card animation cuter"). The older one is SubscribeEnd (series/kit.tsx).
// The brain peeks over the button, looks round, jumps up and lands on it: the button squashes and turns into «✓ Բաժանորդագրված». It sits there and wiggles its feet, then turns a somersault to the
// place of the platforms' like button and cheers under a heart. Its body is a picture (tools/non_essential/brain_body.py), its face, arms and legs are drawn here, so they can move.
// It stays in the strip above the captions (y 1060-1285), at the left. A StudioDef asks for it with `card: "over"`; `overTiming` then ends the film OVER.after seconds after the last word.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { FONT, lerp, pop, ramp } from "../../theme";
import { LIKE_AT, useT } from "../../series/kit";
import { useLook } from "../../series/looks";
import { Sfx } from "../../series/sfx";
import { tr } from "../../lang";
import { clamp01 } from "../kit3";

// before: the card starts this long before the end of the last word; after: the film ends this long after it. A scene's way back to its first frame needs about 1.7 s.
export const OVER = { before: 1.45, after: 1.95 };
// hold: the last picture stands this much longer before the card and the way back (something to read at the end: the songs of in_rainbows); the scene adds the same to its stop(S)
export const overTiming = (beats: { words: { end: number }[] }[], hold = 0) => {
  const end = beats[beats.length - 1].words.slice(-1)[0].end;
  return { from: Math.max(0, end + hold - OVER.before), captionsEnd: end + 0.45, total: end + hold + OVER.after, texts: end + hold + 0.6 };
};

const INK = "#17141A", RIM = "#FFF7EE", lin = (x: number) => x, soft = (x: number) => x * x * (3 - 2 * x);
type Limb = { a: number; up: number }; // a: where the hand is, 0 hangs down, 1 straight up; up: how far the shoulder follows
type Pose = { look?: [number, number]; blink?: number; happy?: number; open?: number; arms?: [Limb, Limb]; legs?: [number, number]; sit?: boolean; blush?: number };
// the mascot, its middle at (0, 0), about 310 wide and 207 high without the limbs
export const MiniBrain: React.FC<Pose> = ({ look = [0, 0], blink = 0, happy = 0, open = 0, arms, legs, sit = false, blush = 0.55 }) => {
  const line = (d: string, w = 8.5) => <path d={d} stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  const arm = (s: 1 | -1, { a, up }: Limb) => {
    const w = (-0.42 + 1.2 * a) * (Math.PI / 2), x0 = s * 146, y0 = 14 - 10 * up, x1 = x0 + s * 84 * Math.cos(w), y1 = y0 - 84 * Math.sin(w), f = Math.atan2(y1 - y0, (x1 - x0) * s);
    return <g key={s}>{line(`M${x0} ${y0} Q${x0 + s * 46} ${(y0 + y1) / 2 + 16} ${x1} ${y1}`)}{[-0.55, 0, 0.55].map((d) => <React.Fragment key={d}>{line(`M${x1} ${y1} l${s * 22 * Math.cos(f + d)} ${22 * Math.sin(f + d)}`, 7)}</React.Fragment>)}</g>;
  };
  const leg = (s: 1 | -1, q: number) => { // q swings the foot
    if (sit) return <g key={s}>{line(`M${s * 44} 86 Q${s * 84} 70 ${s * 122} 97`)}{line(`M${s * 122} 97 q${s * (10 + 7 * q)} ${-20} ${s * (13 + 16 * q)} ${-34 + 5 * Math.abs(q)}`)}</g>; // as a toddler sits: legs to the sides, the feet wiggle; nothing hangs over the button's text
    const x0 = s * 40, y0 = 92, x1 = x0 + s * 4 + 26 * q, y1 = y0 + 78 * Math.cos(q * 0.5);
    return <g key={s}>{line(`M${x0} ${y0} Q${x0 + s * 7 + 6 * q} ${(y0 + y1) / 2} ${x1} ${y1}`)}{line(`M${x1} ${y1} q${s * 13} ${11} ${s * 32} ${-3}`)}</g>;
  };
  const eye = (x: number) => happy > 0.5 ? <path key={x} d={`M${x - 15} -8 q15 -21 30 0`} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
    : <g key={x} transform={`translate(${x + 7 * look[0]},${-13 + 6 * look[1]}) scale(1,${Math.max(0.1, 1 - blink)})`}><circle r={13.5} fill={INK} /><circle cx={4.5} cy={-5} r={4.6} fill="#FFFFFF" /></g>;
  return (
    <g>
      {legs ? [leg(-1, legs[0]), leg(1, legs[1])] : null}
      <image href={staticFile("brand/brain_body.png")} x={-157.5} y={-106} width={315} height={212} />
      {arms ? [arm(-1, arms[0]), arm(1, arms[1])] : null}
      {[-78, 78].map((x) => <ellipse key={x} cx={x + 5 * look[0]} cy={17 + 4 * look[1]} rx={17} ry={10.5} fill="#FF6F8B" opacity={blush} />)}
      {[-39, 39].map(eye)}
      <g transform={`translate(${6 * look[0]},${5 * look[1]})`}>{open > 0.05 ? <path d={`M-21 8 h42 a21 ${8 + 20 * open} 0 0 1 -42 0 Z`} fill="#7A1F33" stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : line("M-20 9 q20 21 40 0", 7.5)}</g>
    </g>
  );
};

const HEART = "M 0 12 C -16 -2 -14 -18 0 -10 C 14 -18 16 -2 0 12 Z";
const PILL = { x: 272, y: 1234, h: 78 }, K = 0.74, SIT = PILL.y - PILL.h / 2 - 101 * K + 3; // the brain's middle when it sits on the button
// seconds from the start of the card: looks over the edge, crouches, leaves, lands, leaves for the like, is there
const AT = { peek: 0.18, crouch: 0.86, jump: 1.0, land: 1.45, off: 2.12, like: 2.58 };
export const SubscribeOver: React.FC = () => {
  const k = useT(), L = useLook();
  const done = k >= AT.land, hit = Math.max(0, k - AT.land), ring = done ? Math.exp(-7 * hit) * Math.cos(21 * hit) : 0; // the button and the brain wobble after the landing
  const rise = soft(ramp(k, AT.peek, 0.3, lin)), air = ramp(k, AT.jump, AT.land - AT.jump, lin), hop = ramp(k, AT.off, AT.like - AT.off, lin), there = Math.max(0, k - AT.like), ring2 = k >= AT.like ? Math.exp(-6 * there) * Math.cos(19 * there) : 0;
  const crouch = ramp(k, AT.crouch, 0.12) * (1 - ramp(k, AT.jump, 0.08)) + ramp(k, AT.off - 0.16, 0.12) * (1 - ramp(k, AT.off, 0.08));
  const x = lerp(PILL.x, LIKE_AT.x - 205, soft(hop));
  const y = lerp(lerp(lerp(PILL.y + 46, PILL.y - 44, rise), SIT, soft(air)), LIKE_AT.y - 6, soft(hop)) - 165 * Math.sin(Math.PI * air) * (air < 1 ? 1 : 0) - 150 * Math.sin(Math.PI * hop) + 9 * crouch;
  const fly = Math.sin(Math.PI * air) * (air < 1 ? 1 : 0) + Math.sin(Math.PI * hop) * 0.7;
  const sy = 1 + 0.13 * fly - 0.16 * crouch - 0.24 * ring - 0.2 * ring2, sx = 1 - 0.1 * fly + 0.12 * crouch + 0.2 * ring + 0.16 * ring2;
  const sitting = done && k < AT.off, cheer = k >= AT.like, side = ramp(k, 0.48, 0.12) - 2 * ramp(k, 0.66, 0.14) + ramp(k, 0.84, 0.1), blink = Math.max(0, 1 - Math.abs(k - 0.62) / 0.06, 1 - Math.abs(k - AT.off + 0.02) / 0.05);
  const wave = 0.5 + 0.28 * Math.sin(hit * 17), swing = Math.sin(hit * 15), up = 0.95 + 0.12 * Math.sin(there * 22);
  const pose: Pose = k < AT.jump ? { look: [side, 0.1], blink, blush: 0.4 }
    : cheer ? { happy: 1, open: 0.9, arms: [{ a: up, up: 1 }, { a: 1.9 - up, up: 1 }], legs: [0.12 * Math.sin(there * 16), -0.12 * Math.sin(there * 16)], blush: 0.8 }
    : sitting ? { happy: hit > 0.06 ? 1 : 0, open: 0.55, arms: [{ a: 0.15, up: 0 }, { a: wave + 0.25, up: 1 }], legs: [swing, -swing], sit: true, blush: 0.75 }
    : { look: [0, hop > 0 ? 0 : -0.6], open: 1, arms: [{ a: 0.95, up: 1 }, { a: 0.95, up: 1 }], legs: [0.5, -0.5] };
  const gone = ramp(k, AT.off + 0.1, 0.22), born = Math.min(1.06, pop(k, 0, 12, 0.6)), press = 0.24 * ring * (done ? 1 : 0);
  const rim = [[4, 0], [-4, 0], [0, 4], [0, -4]].map(([a, b]) => `drop-shadow(${a}px ${b}px 0 ${RIM})`).join(" ");
  const pill = (
    <div key="pill" style={{ position: "absolute", left: PILL.x - 300, width: 600, top: PILL.y - PILL.h / 2, height: PILL.h, display: "flex", justifyContent: "center", opacity: clamp01(k * 9) * (1 - gone), transform: `translateY(${16 * Math.max(0, press) + 30 * gone}px) scale(${born * (1 + 0.5 * press)}, ${born * (1 - press)})`, transformOrigin: "50% 100%" }}>
      <span style={{ display: "flex", alignItems: "center", padding: "0 28px", borderRadius: PILL.h / 2, background: done ? "#FFFFFF" : L.bone, border: `4px solid ${done ? "#CFC8C0" : "#FFFFFF"}`, boxShadow: "0 7px 16px rgba(30,20,30,0.35)", color: done ? "#6F6670" : "#FFFFFF", fontFamily: FONT, fontSize: 37, fontWeight: 900, whiteSpace: "nowrap" }}>{tr(done ? "✓ Բաժանորդագրված" : "Բաժանորդագրվիր")}</span>
    </div>
  );
  const brain = (
    <svg key="brain" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: rim, opacity: rise > 0 ? 1 : 0 }}>
      <clipPath id="over-the-edge"><rect x={0} y={0} width={1080} height={k < AT.jump + 0.06 ? PILL.y : 1920} /></clipPath>
      <g clipPath="url(#over-the-edge)"><g transform={`translate(${x.toFixed(2)},${(y + 62 * (1 - sy)).toFixed(2)}) rotate(${(360 * soft(hop) + (sitting ? 4 * Math.sin(hit * 9) : cheer ? 5 * Math.sin(there * 11) : 0)).toFixed(2)}) scale(${(K * sx).toFixed(4)},${(K * sy).toFixed(4)})`}><MiniBrain {...pose} /></g></g>
    </svg>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Sfx cues={[{ t: AT.peek, name: "pop", gain: 0.1 }, { t: AT.jump, name: "swish", gain: 0.1 }, { t: AT.land, name: "click" }, { t: AT.land + 0.08, name: "ding" }, { t: AT.off, name: "swish" }, { t: AT.like, name: "chime" }]} />
      {k < AT.jump + 0.06 ? [brain, pill] : [pill, brain] /* it hides behind the button until it jumps */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {Array.from({ length: 9 }, (_, j) => { const f = ramp(k, AT.land, 0.65), a = Math.PI * (1.08 + (j / 8) * 0.84), d = 60 + 150 * f; return f <= 0 || f >= 1 ? null : <circle key={j} cx={PILL.x + Math.cos(a) * d * 1.25} cy={PILL.y - 12 + Math.sin(a) * d * 0.72 + 60 * f * f} r={j % 2 ? 7 : 10} fill={["#FFD43B", "#FF7F95", "#56B5AB"][j % 3]} opacity={1 - f} />; })}
        {k > AT.like ? <g transform={`translate(${LIKE_AT.x},${LIKE_AT.y})`}>
          <path d={HEART} fill={L.bone} stroke="#FFFFFF" strokeWidth={2} transform={`scale(${(3.4 * Math.min(1.25, pop(k, AT.like, 11, 0.4)) * (1 + 0.07 * Math.sin(there * 12))).toFixed(3)})`} />
          {[0, 1, 2, 3].map((j) => { const f = ramp(k, AT.like + 0.06 + j * 0.1, 0.7, lin); return <path key={j} d={HEART} fill={["#FF7F95", L.bone][j % 2]} transform={`translate(${(j - 1.5) * 34 + 9 * Math.sin(f * 7 + j)} ${-52 - 170 * f}) scale(${1.25 - 0.5 * f})`} opacity={f > 0 ? 1 - f : 0} />; })}
        </g> : null}
      </svg>
    </AbsoluteFill>
  );
};
