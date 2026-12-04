// The colour-blind friend: two balls, swapped or not behind a curtain, "did I swap?", twenty rounds.
// Left panel: what you see (red, green). Right panel: what your friend sees (the same khaki twice).
import React from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, easeInOut, lerp, pop, ramp } from "../theme";
import { Backdrop, Bubble, CheckMark, EyeIcon, HalvingBar, Label } from "./common";

// Timing (Hayk's review, 2026-12-04): round 1 is told slowly in the "balls" beat; rounds 2-4 play at normal speed with
// the balls in view while the voice says "you answer right every time"; on "bit" two rows show the friend's code
// (1 = swapped, 0 = kept) and your answers; rounds 5-20 play while the voice explains the code (from "Փոխեց", slowing
// from ~1.2 s to ~0.25 s a round, balls in view), so the rows are full before the odds; then the probability bar
// counts 1, 2, 10 and 20 bits and holds each value while the voice says it (Codex review X11; in the first try the
// rounds ran inside that sentence and the bar showed 1/8 on "quarter"); "real systems" adds the line about codes of
// more than a hundred bits; "after twenty rounds" ends it.
export const BALLS_T = { intro: 0.2, r1: 2.8, vis: 8.4, bits: 15.9, code: 18.5, fast: 27.0, two: 30.0, ten: 32.0, twenty: 34.0, real: 35.0, sure: 40.0, end: 43.0 };
export type BallsTimes = typeof BALLS_T;

const ROUNDS = 20;
// swap decisions, fixed so every render tells the same story; rounds 1-4 show both cases (swap, keep, keep, swap)
const FIRST = [true, false, false, true];
const SWAPS = Array.from({ length: ROUNDS }, (_, i) => (i < FIRST.length ? FIRST[i] : random(`swap-${i}`) < 0.5));

// how many bits the probability bar counts at time t: 1 on "one", then a short ramp to 2, 10 and 20 on those words
const counted = (t: number, T: BallsTimes) =>
  t < T.fast ? 0 : 1 + ramp(t, T.two - 0.15, 0.35, easeInOut) + 8 * ramp(t, T.ten - 0.15, 0.5, easeInOut) + 10 * ramp(t, T.twenty - 0.15, 0.5, easeInOut);

// one round: the curtain (slow and shown rounds only), the swap (or, in fast rounds, a hop for "kept"), the answer
type Plan = { start: number; next: number; curtain: [number, number, number, number] | null; move: [number, number]; answer: number };
const plans = (T: BallsTimes): Plan[] => {
  const order = [T.r1, T.vis, T.bits, T.code, T.fast, T.two, T.ten, T.twenty, T.sure];
  if (order.some((x, i) => i > 0 && !(order[i - 1] < x))) throw new Error(`balls checkpoints out of order: ${JSON.stringify(T)}`);
  const L = (T.bits - T.vis) / 3;
  if (L < 1.8) throw new Error(`rounds 2-4 need 1.8 s each, the voice gives ${L.toFixed(2)} s: ${JSON.stringify(T)}`);
  const out: Plan[] = [];
  const s0 = T.r1; // round 1, slow: the coin, the curtain, the swap behind it
  out.push({ start: s0, next: T.vis, curtain: [s0, s0 + 0.5, s0 + 2.7, s0 + 3.2], move: [s0 + 1.75, s0 + 2.65], answer: s0 + 4.4 });
  for (let k = 0; k < 3; k++) { // rounds 2-4: close 0.35 s, swap behind the curtain, open, answer, then the result stays
    const s = T.vis + k * L;
    out.push({ start: s, next: s + L, curtain: [s, s + 0.35, s + 1.1, s + 1.45], move: [s + 0.45, s + 1.05], answer: s + 1.6 });
  }
  // rounds 5-20: no curtain, a slide (swap) or a hop (keep), the answer as it lands; each round shorter than the last
  const w = Array.from({ length: ROUNDS - 4 }, (_, k) => 1 / (1 + 0.25 * k));
  const span = T.fast - 0.4 - T.code, sum = w.reduce((x, y) => x + y, 0);
  if (span < 4) throw new Error(`rounds 5-20 need at least 4 s before "one", the voice gives ${span.toFixed(2)} s: ${JSON.stringify(T)}`);
  let a = T.code;
  for (let i = 4; i < ROUNDS; i++) {
    const d = (span * w[i - 4]) / sum, m = Math.min(0.45, 0.6 * d);
    out.push({ start: a, next: a + d, curtain: null, move: [a, a + m], answer: a + m });
    a += d;
  }
  return out;
};

const PANEL = { y: 120, w: 840, h: 520 };
const LEFT_X = 90, RIGHT_X = 990;
const BALL_R = 82;

const Ball: React.FC<{ cx: number; cy: number; color: string; id: string }> = ({ cx, cy, color, id }) => (
  <g>
    <ellipse cx={cx} cy={cy + BALL_R + 26} rx={BALL_R * 0.95} ry={16} fill="rgba(0,0,0,0.45)" />
    <defs>
      <radialGradient id={`g-${id}`} cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.18" stopColor={color} />
        <stop offset="0.85" stopColor={color} stopOpacity="0.9" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.55" />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={BALL_R} fill={`url(#g-${id})`} />
    <ellipse cx={cx - BALL_R * 0.32} cy={cy - BALL_R * 0.42} rx={BALL_R * 0.22} ry={BALL_R * 0.12} fill="#fff" opacity="0.55" transform={`rotate(-30 ${cx - BALL_R * 0.32} ${cy - BALL_R * 0.42})`} />
  </g>
);

// a cupped hand under each ball
const Palm: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g>
    <path d={`M ${cx - 110} ${cy + 40} Q ${cx} ${cy + 150} ${cx + 110} ${cy + 40} L ${cx + 96} ${cy + 72} Q ${cx} ${cy + 168} ${cx - 96} ${cy + 72} Z`} fill="#3B4150" />
    <path d={`M ${cx - 110} ${cy + 40} Q ${cx} ${cy + 150} ${cx + 110} ${cy + 40}`} fill="none" stroke="#5B6374" strokeWidth="5" strokeLinecap="round" />
  </g>
);

const Panel: React.FC<{
  x: number; title: string; colorblind: boolean; redLeft: boolean; swapK: number; swapping: boolean; hop: number; cover: number; t: number; intro: number;
}> = ({ x, title, colorblind, redLeft, swapK, swapping, hop, cover, intro }) => {
  const cy = 340;
  const ax = 260, bx = 580; // ball x inside the panel
  // during a swap the balls trade places on two arcs
  const k = swapping ? easeInOut(swapK) : 0;
  const leftBall = { x: lerp(ax, bx, k), y: cy - Math.sin(k * Math.PI) * 90 - hop * 34 };
  const rightBall = { x: lerp(bx, ax, k), y: cy + Math.sin(k * Math.PI) * 40 - hop * 34 };
  const redPos = redLeft ? leftBall : rightBall;
  const greenPos = redLeft ? rightBall : leftBall;
  const red = colorblind ? C.khaki : C.red;
  const green = colorblind ? C.khaki : C.green;
  const drop = (d: number) => (1 - Math.min(1, pop(intro, d, 10, 0.45))) * -260;
  return (
    <div style={{ position: "absolute", left: x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 34, background: "linear-gradient(180deg, #1D2029, #14161C)", border: "2px solid rgba(255,255,255,0.08)", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 16, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: C.ink }}>
        <EyeIcon size={46} color={colorblind ? C.khaki : C.orange} />
        {title}
      </div>
      <svg width={PANEL.w} height={PANEL.h} style={{ position: "absolute", left: 0, top: 0 }}>
        <Palm cx={ax} cy={cy} />
        <Palm cx={bx} cy={cy} />
        <g transform={`translate(0 ${drop(0.1)})`}>
          <Ball cx={redPos.x} cy={redPos.y} color={red} id={`r${x}`} />
        </g>
        <g transform={`translate(0 ${drop(0.28)})`}>
          <Ball cx={greenPos.x} cy={greenPos.y} color={green} id={`g${x}`} />
        </g>
      </svg>
      {/* the curtain: "behind his back" */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${cover * 100}%`, background: "repeating-linear-gradient(90deg, #2A2E38 0 38px, #242832 38px 76px)", borderBottom: cover > 0.02 ? `6px solid ${C.orange}` : "none", boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: FONT, fontSize: 30, fontWeight: 600, color: C.dim, opacity: cover > 0.9 ? 1 : 0 }}>
          մեջքի ետևում
        </div>
      </div>
    </div>
  );
};

// a coin that spins and lands on swap / no swap
const Coin: React.FC<{ t: number; t0: number; dur: number; swap: boolean }> = ({ t, t0, dur, swap }) => {
  const p = ramp(t, t0, dur, easeInOut);
  if (t < t0 - 0.2 || t > t0 + dur + 1.0) return null;
  const spins = 5 + (swap ? 0 : 0.5);
  const angle = p * spins * 360;
  const fade = interpolate(t, [t0 - 0.2, t0, t0 + dur + 0.6, t0 + dur + 1.0], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = 380 - Math.sin(p * Math.PI) * 170;
  return (
    <div style={{ position: "absolute", left: 960 - 75, top: y - 75, width: 150, height: 150, opacity: fade, perspective: 600 }}>
      <div style={{ width: 150, height: 150, borderRadius: "50%", transform: `rotateX(${angle}deg)`, background: "radial-gradient(circle at 35% 30%, #FFE08A, #F2A800 55%, #9A6A00)", border: "5px solid #FFD25A", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(242,168,0,0.5)" }}>
        <div style={{ fontFamily: FONT, fontSize: 72, fontWeight: 800, color: "#3A2500", textAlign: "center", lineHeight: 1.05, transform: Math.cos((angle * Math.PI) / 180) < 0 ? "scaleY(-1)" : undefined }}>
          ?
        </div>
      </div>
    </div>
  );
};

// the friend's code and your answers, one cell per round (1 = swapped, 0 = kept); lit = counted by the bar
const CELL_X = 410, CELL_W = (1100 - 19 * 8) / 20, CELL_H = 42;
const BitRows: React.FC<{ y: number; answered: number; lit: number; opacity: number }> = ({ y, answered, lit, opacity }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1920, opacity }}>
    {[{ who: "Ընկերդ", color: C.blue, dy: 0 }, { who: "Դու", color: C.orange, dy: CELL_H + 10 }].map((row) => (
      <div key={row.who} style={{ position: "absolute", left: 0, top: row.dy, width: 1920, height: CELL_H }}>
        <div style={{ position: "absolute", left: CELL_X - 220, width: 200, top: 4, textAlign: "right", fontFamily: FONT, fontSize: 28, fontWeight: 700, color: row.color }}>{row.who}</div>
        {Array.from({ length: ROUNDS }, (_, i) => {
          const filled = i < answered, on = filled && i < lit;
          return (
            <div key={i} style={{ position: "absolute", left: CELL_X + i * (CELL_W + 8), top: 0, width: CELL_W, height: CELL_H, borderRadius: 9, boxSizing: "border-box",
              border: `2px solid ${on ? row.color : filled ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.12)"}`, background: on ? `${row.color}2E` : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 30, fontWeight: 800, color: on ? row.color : C.dim }}>
              {filled ? (SWAPS[i] ? "1" : "0") : ""}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

export const BallsScene: React.FC<{ T?: BallsTimes }> = ({ T = BALLS_T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const P = plans(T);

  // walk the rounds up to now: red starts on the left, every finished swap flips it
  let redLeft = true, cover = 0, swapK = 0, swapping = false, hop = 0, answered = 0, current = -1;
  for (let i = 0; i < ROUNDS; i++) {
    const p = P[i];
    if (t < p.start) break;
    current = i;
    if (p.curtain) {
      const [c0, c1, c2, c3] = p.curtain;
      cover = Math.max(cover, ramp(t, c0, c1 - c0, easeInOut) * (1 - ramp(t, c2, c3 - c2, easeInOut)));
    }
    const [m0, m1] = p.move;
    if (SWAPS[i]) {
      if (t >= m1) redLeft = !redLeft;
      else if (t >= m0) { swapping = true; swapK = (t - m0) / (m1 - m0); }
    } else if (!p.curtain && t >= m0 && t < m1) hop = Math.sin(((t - m0) / (m1 - m0)) * Math.PI);
    if (t >= p.answer) answered = i + 1;
  }

  const intro = t;
  const lit = t < T.fast ? ROUNDS : Math.floor(counted(t, T) + 1e-6);
  const rowsIn = ramp(t, T.bits, 0.6);
  const barIn = ramp(t, T.fast - 0.6, 0.6);
  const endIn = ramp(t, T.sure + 0.2, 0.6);
  // your answer for rounds 2-4, under your panel; gone once the rows take over (it overlapped the bar before)
  const shown = current >= 1 && current <= 3 && answered === current + 1 && t < T.bits - 0.2;

  return (
    <Backdrop glow="rgba(111,168,255,0.06)">
      <Panel x={LEFT_X} title="Դու տեսնում ես" colorblind={false} redLeft={redLeft} swapK={swapK} swapping={swapping} hop={hop} cover={cover} t={t} intro={intro - T.intro} />
      <Panel x={RIGHT_X} title="Ընկերդ տեսնում է" colorblind redLeft={redLeft} swapK={swapK} swapping={swapping} hop={hop} cover={cover} t={t} intro={intro - T.intro} />
      <Label text="դալտոնիկ է" x={RIGHT_X + PANEL.w - 40} y={PANEL.y + 32} size={26} color={C.khaki} align="right" width={300} opacity={ramp(t, 1.2, 0.5)} />

      {/* round 1, told slowly */}
      <Coin t={t} t0={P[0].start + 0.6} dur={1.0} swap={SWAPS[0]} />
      <Label text="ընկերդ է որոշում, դու չես տեսնում" x={960} y={PANEL.y + PANEL.h + 30} size={28} color={C.dim} width={700} opacity={ramp(t, P[0].start + 0.6, 0.3) * (1 - ramp(t, P[0].start + 2.0, 0.4))} />
      <Bubble text="Փոխեցի՞" x={RIGHT_X + 620} y={PANEL.y + PANEL.h + 10} t={t} t0={P[0].start + 3.2} tail="down" accent={C.blue} out={T.vis - 0.1} />
      <Bubble text="Այո, փոխեցիր" x={LEFT_X + 260} y={PANEL.y + PANEL.h + 10} t={t} t0={P[0].start + 4.0} tail="down" accent={C.orange} out={T.vis - 0.1} />

      {shown ? (
        <div style={{ position: "absolute", left: LEFT_X, width: PANEL.w, top: PANEL.y + PANEL.h + 22, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: C.ink, opacity: ramp(t, P[current].answer, 0.25) }}>
          {SWAPS[current] ? "փոխեցիր" : "չփոխեցիր"}
          <CheckMark size={46} />
        </div>
      ) : null}

      <BitRows y={PANEL.y + PANEL.h + 22} answered={answered} lit={lit} opacity={rowsIn} />
      <HalvingBar x={CELL_X} y={PANEL.y + PANEL.h + 140} width={1100} rounds={counted(t, T)} opacity={barIn} dots={false} label="Միայն գուշակելով հաջողելու հավանականությունը" roundWord="Բիթ" />
      <div style={{ position: "absolute", left: CELL_X + 500, width: 600, top: PANEL.y + PANEL.h + 140 + 112, textAlign: "right", fontFamily: FONT, fontSize: 32, fontWeight: 700, color: C.khaki, opacity: ramp(t, T.real, 0.5) * (1 - ramp(t, T.sure, 0.4)) }}>
        իրական համակարգերում՝ 100-ից ավելի բիթ
      </div>

      {/* the end: he is sure, and still does not know which is red */}
      <div style={{ position: "absolute", left: RIGHT_X, width: PANEL.w, top: PANEL.y + 170, display: "flex", justifyContent: "center", opacity: endIn }}>
        <CheckMark size={120} progress={ramp(t, T.sure + 0.2, 0.6)} />
      </div>
      <div style={{ position: "absolute", left: RIGHT_X, width: PANEL.w, top: PANEL.y + 96, textAlign: "center", fontFamily: FONT, fontSize: 36, fontWeight: 700, color: C.ink, opacity: ramp(t, T.sure + 0.8, 0.6) }}>
        Համոզված է, բայց <span style={{ color: C.orange }}>որն է կարմիրը՝</span> չգիտի
      </div>
    </Backdrop>
  );
};
