// "The 99% test" (9:16 Short, draft for review; DECISIONS #28). A crowd of 1,000 dots (40 x 25) with 10 sick
// people and 10 false positives at fixed places (seed 509), scanned, pulled out and counted; then a rarer disease,
// the retest, and the formula. Moments are tied to the narration's words.
// 2026-12-05 (Hayk's review): the paper look and CaptionsV2; every number that is said is also on screen, with its
// calculation (Calc chips: 1000 x 1% = 10, 1000 - 10 = 990, 990 x 1% ~ 10, 10 + 10 = 20, 10 / 20 = 50%); a bigger
// grid that fills the frame; the study's source on screen; the strike on "99%?" drawn instead of a red cross; the
// retest told in one line of reasoning, its independence condition as a small line on screen.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import TL from "../data/bayes_test.json";
import { FONT, easeInOut, lerp, pop, ramp, shuffled } from "../theme";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "./captions";
import { Bg, Lbl, Rough, SourceLine, SubscribeEnd, TitleBar, endCardTiming, rel, useRough, useT } from "./kit";
import { LookCtx, lookOf, useLook } from "./looks";
import type { Look } from "./looks";

const S = loadTimeline(TL, "bayes_test", "portrait_v2");
export const BAYES_FPS = 30;
const EC = endCardTiming(S.beats); // the subscribe end card after the last word (DECISIONS #39)
const TAIL_S = EC.total - S.duration;
export const BAYES_FRAMES = Math.ceil(EC.total * BAYES_FPS);
const src = (key: string) => S.beat(key).screen_small;

const COLS = 40, CELL = 20, GX = 140, GY = 380;
const dotX = (i: number) => GX + (i % COLS) * CELL + CELL / 2;
const dotY = (i: number) => GY + Math.floor(i / COLS) * CELL + CELL / 2;
const ORDER = shuffled(Array.from({ length: 1000 }, (_, i) => i), "bayes-509");
const SICK = ORDER.slice(0, 10);
const FALSE_POS = ORDER.slice(10, 20);
const RARE_SICK = ORDER.slice(0, 1);
const RARE_FP = ORDER.slice(20, 30);
// colours: healthy grey, sick = the look's bone colour, a positive test = a ring in the air colour
const healthy = (L: Look) => (L.id === "dark" ? "#5A606A" : L.id === "paper" ? "#BCB1A7" : L.faint);

const Person: React.FC<{ x: number; y: number; color: string; ring: number; size?: number; opacity?: number }> = ({ x, y, color, ring, size = 64, opacity = 1 }) => {
  const L = useLook();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity, overflow: "visible" }}>
      {ring > 0 ? <circle cx="50" cy="50" r="52" fill="none" stroke={L.air} strokeWidth="8" opacity={ring} /> : null}
      <circle cx="50" cy="34" r="16" fill={color} stroke={L.headLine} strokeWidth="3" />
      <path d="M 20 88 Q 50 50 80 88 Z" fill={color} stroke={L.headLine} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
};

// the 1,000-dot grid; each dot's colour / ring / offset comes from the caller
type DotState = { color: string; ring: number; dx?: number; dy?: number; opacity?: number; grey?: boolean };
const Grid: React.FC<{ fill: number; state: (i: number) => DotState; dim?: number }> = ({ fill, state, dim = 0 }) => {
  const L = useLook();
  return (
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {Array.from({ length: 1000 }, (_, i) => {
        if (i / 1000 > fill) return null;
        const s = state(i);
        const x = dotX(i) + (s.dx ?? 0), y = dotY(i) + (s.dy ?? 0);
        const op = (s.opacity ?? 1) * (s.grey ? Math.max(0.04, 1 - 0.75 * dim) : 1);
        return (
          <g key={i} opacity={op}>
            <circle cx={x} cy={y} r={7.5} fill={s.color} />
            {s.ring > 0 ? <circle cx={x} cy={y} r={10.5} fill="none" stroke={L.air} strokeWidth="3.2" opacity={s.ring} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

// a calculation, said and shown: one line in a card, popping in at `on`
const Calc: React.FC<{ children: React.ReactNode; on: number; y?: number; size?: number }> = ({ children, on, y = 920, size = 52 }) => {
  const L = useLook();
  if (on <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", opacity: Math.min(1, on * 2) }}>
      <span style={{ display: "inline-block", padding: "12px 30px", borderRadius: 22, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, fontFamily: FONT, fontSize: size, fontWeight: 900, color: L.ink, fontVariantNumeric: "tabular-nums", transform: `scale(${0.85 + 0.15 * Math.min(1.05, on)})` }}>{children}</span>
    </div>
  );
};
// which of several timed items is current: the last one whose start has passed (and before `end`)
const current = (t: number, starts: number[], end = Infinity) => {
  let k = -1;
  starts.forEach((s, i) => {
    if (t >= s) k = i;
  });
  return t < end ? k : -1;
};

const Big: React.FC<{ text: React.ReactNode; on: number; y: number; size?: number; color?: string }> = ({ text, on, y, size = 72, color }) => {
  const L = useLook();
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, textAlign: "center", fontFamily: FONT, fontSize: size, fontWeight: 900, color: color ?? L.ink, opacity: on, transform: `scale(${0.9 + 0.1 * on})`, lineHeight: 1.15 }}>{text}</div>
  );
};

// ---------- scenes ----------
const Hook: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const rough = useRough("by-rough-hook");
  return (
    <Bg>
      <TitleBar y={300} on={ramp(t, 0.05, 0.5)} size={48}>հազվադեպ հիվանդություն</TitleBar>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 400, textAlign: "center", fontFamily: FONT, fontSize: 190, fontWeight: 900, color: L.hot, opacity: ramp(t, m.test, 0.4), transform: `scale(${Math.min(1, pop(t, m.test, 9, 0.55))})` }}>99%</div>
      <div style={{ position: "absolute", left: 340, top: 660, width: 400, height: 270, opacity: ramp(t, m.result, 0.4), transform: `rotate(${-3 + 2 * Math.sin(t * 2)}deg) scale(${Math.min(1, pop(t, m.result, 9, 0.55))})` }}>
        <svg width={400} height={270} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <Rough id="by-rough-hook" amount={4} />
          <rect x={4} y={4} width={392} height={262} rx={30} fill={L.panel} stroke={L.headLine} strokeWidth={L.lineW} filter={rough} />
        </svg>
        <div style={{ position: "relative", textAlign: "center", paddingTop: 22, fontFamily: FONT, fontSize: 34, fontWeight: 800, color: L.dim }}>Արդյունք</div>
        <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, fontSize: 150, fontWeight: 900, color: L.bone, lineHeight: 1 }}>+</div>
      </div>
      <Big text={<>Իսկապե՞ս <span style={{ color: L.bone }}>հիվանդ</span> ես</>} on={ramp(t, m.q, 0.5)} y={980} size={54} />
    </Bg>
  );
};

const Guess: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const strike = ramp(t, 0.6, 0.5);
  const docs = ramp(t, m.doctors, 0.4) * (1 - ramp(t, m.real - 0.2, 0.3));
  // 21% of 160 lit as a rounded picture; the label gives only the paper's 21% (fact-check B6, 2026-12-06: no count in the source)
  const lit = Math.round(34 * ramp(t, m.doctors + 1.6, 1.2, (x) => x));
  const dep = ramp(t, m.real, 0.4) * (1 - ramp(t, m.count, 0.4));
  return (
    <Bg>
      <SourceLine text={src("guess")} on={docs} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 300, textAlign: "center", opacity: 1 - 0.75 * ramp(t, m.doctors, 0.4) }}>
        <span style={{ position: "relative", display: "inline-block", fontFamily: FONT, fontSize: 130, fontWeight: 900, color: L.ink }}>
          99%?
          <span style={{ position: "absolute", left: "-3%", top: "52%", height: 14, width: `${106 * strike}%`, borderRadius: 7, background: L.bone, transform: "rotate(-7deg)", transformOrigin: "0 50%" }} />
        </span>
      </div>
      {/* the 160 gynecologists, a fifth of them right */}
      <div style={{ position: "absolute", left: 150, top: 500, width: 780, display: "grid", gridTemplateColumns: "repeat(16, 1fr)", gap: 8, opacity: docs }}>
        {Array.from({ length: 160 }, (_, i) => {
          const c = i < lit ? L.air : healthy(L);
          return <svg key={i} width="40" height="40" viewBox="0 0 100 100"><circle cx="50" cy="34" r="17" fill={c} /><path d="M 18 90 Q 50 50 82 90 Z" fill={c} /></svg>;
        })}
      </div>
      <Lbl text={<>160 գինեկոլոգ՝ ճիշտ է <span style={{ color: L.air }}>21%</span>-ը</>} x={540} y={1000} size={40} weight={850} opacity={docs} width={900} />
      {/* the answer depends on how rare the disease is */}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 520, opacity: dep }}>
        <Lbl text="կախված է՝ որքան հազվադեպ է" x={540} y={0} size={40} weight={850} color={L.dim} width={900} />
        {[["100-ից 1", "50%"], ["1000-ից 1", "9%"], ["...", "?"]].map(([rare, p], k) => (
          <div key={k} style={{ position: "absolute", left: 130 + k * 290, top: 90, width: 250, opacity: ramp(t, m.real + 0.6 + k * 0.5, 0.3), transform: `scale(${Math.min(1, pop(t, m.real + 0.6 + k * 0.5, 9, 0.6))})` }}>
            <div style={{ borderRadius: 26, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, padding: "20px 10px", textAlign: "center" }}>
              <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: L.bone }}>{rare}</div>
              <div style={{ fontFamily: FONT, fontSize: 80, fontWeight: 900, color: L.ink, lineHeight: 1.1 }}>{p}</div>
            </div>
          </div>
        ))}
      </div>
      <TitleBar y={560} on={ramp(t, m.count, 0.4)} size={56}>Հաշվենք մարդկանցով</TitleBar>
    </Bg>
  );
};

// beats crowd -> reveal: fill, 10 sick, the meaning panel, scan, 10 false positives, pull out, 10 / 20
const CrowdMain: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const G = healthy(L);
  const fill = ramp(t, 0.2, 1.4, (x) => x);
  const sick = ramp(t, m.sick, 0.5);
  const panel = ramp(t, m.meaning, 0.4) * (1 - ramp(t, m.scan - 0.4, 0.4));
  const scanY = lerp(GY - 20, GY + 520, ramp(t, m.scan, 1.6, (x) => x));
  const scanOn = ramp(t, m.scan, 0.2) * (1 - ramp(t, m.scan + 1.6, 0.3));
  const fp = ramp(t, m.fp, 0.6);
  const pull = ramp(t, m.pull, 1.2, easeInOut);
  const sickSet = new Set(SICK), fpSet = new Set(FALSE_POS);
  const target = (i: number) => {
    const k = sickSet.has(i) ? SICK.indexOf(i) : 10 + FALSE_POS.indexOf(i);
    return { x: 230 + (k % 10) * 69, y: 520 + Math.floor(k / 10) * 150 };
  };
  const state = (i: number): DotState => {
    if (sickSet.has(i)) return { color: sick > 0.5 ? L.bone : G, ring: dotY(i) < scanY || t > m.scan + 1.6 ? 1 : 0, opacity: 1 - pull };
    if (fpSet.has(i)) return { color: G, ring: fp, opacity: 1 - pull, grey: true };
    return { color: G, ring: 0, grey: true };
  };
  const calcs: [number, React.ReactNode][] = [
    [m.sickCount, <>1000 × 1% ≈ <span style={{ color: L.bone }}>10 հիվանդ</span></>],
    [m.scan + 0.6, <>10 հիվանդ → <span style={{ color: L.air }}>10 դրական</span></>],
    [m.healthyAll, <>1000 − 10 = 990 առողջ</>],
    [m.fp, <>990 × 1% ≈ <span style={{ color: L.air }}>10 կեղծ դրական</span></>],
    [m.pull, <>10 + 10 = <span style={{ color: L.air }}>20 դրական</span></>],
  ];
  const ci = current(t, calcs.map((c) => c[0]), m.result);
  return (
    <Bg>
      <TitleBar y={292} on={ramp(t, 0.2, 0.4) * (1 - ramp(t, m.meaning - 0.3, 0.3)) + ramp(t, m.scan, 0.3) * (1 - ramp(t, m.pull, 0.3))} size={44}>1000 մարդ</TitleBar>
      <Grid fill={fill} state={state} dim={Math.max(panel * 0.8, pull * 1.3)} />
      {scanOn > 0 ? <div style={{ position: "absolute", left: GX - 20, width: 840, top: scanY, height: 8, borderRadius: 4, background: L.air, opacity: scanOn, boxShadow: `0 0 18px ${L.air}` }} /> : null}
      {calcs.map(([s, node], k) => <Calc key={k} on={k === ci ? ramp(t, s, 0.3) * (1 - panel) : 0}>{node}</Calc>)}
      {/* the meaning of "99%" in this example */}
      {panel > 0 ? (
        <div style={{ position: "absolute", left: 110, top: 370, width: 860, height: 520, borderRadius: 34, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, opacity: panel, display: "flex", justifyContent: "space-around", alignItems: "center", boxSizing: "border-box" }}>
          {[{ c: L.bone, label: <>100 հիվանդից՝<br /><b>99</b>-ը դրական</> }, { c: G, label: <>100 առողջից՝<br /><b>1</b>-ը դրական</> }].map((b, k) => (
            <div key={k} style={{ textAlign: "center", width: 390 }}>
              <svg width="270" height="270" viewBox="0 0 220 220">
                {Array.from({ length: 100 }, (_, j) => {
                  const x = 11 + (j % 10) * 22, y = 11 + Math.floor(j / 10) * 22;
                  const ringed = k === 0 ? j < 99 : j === 57;
                  return <g key={j}><circle cx={x} cy={y} r={7} fill={b.c} />{ringed ? <circle cx={x} cy={y} r={9.8} fill="none" stroke={L.air} strokeWidth="2.6" opacity={ramp(t, m.meaning + 1.2 + k * 1.5, 0.6)} /> : null}</g>;
                })}
              </svg>
              <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 750, color: L.ink, marginTop: 14, lineHeight: 1.25 }}>{b.label}</div>
            </div>
          ))}
        </div>
      ) : null}
      <TitleBar y={292} on={panel} size={44}>«99%»՝ մեր օրինակում</TitleBar>
      {/* the 20 positives pulled out as people */}
      {pull > 0
        ? [...SICK, ...FALSE_POS].map((i, k) => {
            const tg = target(i);
            return <Person key={i} x={lerp(dotX(i), tg.x, pull)} y={lerp(dotY(i), tg.y, pull)} size={lerp(18, 64, pull)} color={k < 10 ? L.bone : G} ring={1} />;
          })
        : null}
      <Lbl text="հիվանդ" x={540} y={430} size={34} weight={850} color={L.bone} opacity={ramp(t, m.pull + 1.2, 0.4)} width={400} />
      <Lbl text="առողջ" x={540} y={712} size={34} weight={850} color={L.dim} opacity={ramp(t, m.pull + 1.2, 0.4)} width={400} />
      <Big text={<><span style={{ color: L.bone }}>10</span> / 20 = <span style={{ color: L.hot }}>50%</span></>} on={ramp(t, m.result, 0.5)} y={880} size={96} />
    </Bg>
  );
};

// why: 10 sick against 1% of 990 healthy
const Why: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const G = healthy(L);
  const gather = ramp(t, 0.3, 1.2, easeInOut);
  const slice = ramp(t, m.slice, 1.2, easeInOut);
  const sickSet = new Set(SICK), fpSet = new Set(FALSE_POS);
  const state = (i: number): DotState => {
    if (sickSet.has(i)) {
      const k = SICK.indexOf(i);
      return { color: L.bone, ring: 0, dx: lerp(0, 640 + (k % 5) * 24 - dotX(i), gather), dy: lerp(0, 960 + Math.floor(k / 5) * 24 - dotY(i), gather) };
    }
    if (fpSet.has(i)) {
      const k = FALSE_POS.indexOf(i);
      return { color: slice > 0 ? L.air : G, ring: 0, dx: lerp(0, 330 + (k % 5) * 24 - dotX(i), slice), dy: lerp(0, 960 + Math.floor(k / 5) * 24 - dotY(i), slice) };
    }
    return { color: G, ring: 0, grey: true };
  };
  return (
    <Bg>
      <TitleBar y={292} on={ramp(t, 0.3, 0.4)} size={44}>990 առողջ, 10 հիվանդ</TitleBar>
      <Grid fill={1} state={state} dim={0.35 * gather} />
      <Lbl text="10 հիվանդ" x={690} y={1020} size={36} weight={850} color={L.bone} width={320} opacity={gather} />
      <Lbl text="990 × 1% ≈ 10" x={390} y={1020} size={36} weight={850} color={L.air} width={360} opacity={slice} />
      <Big text="նույնքան" on={ramp(t, m.slice + 1.4, 0.4)} y={1080} size={44} color={L.hot} />
    </Bg>
  );
};

// rarer: 1 in 1000
const Rarer: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const G = healthy(L);
  const fill = ramp(t, 0.2, 0.8, (x) => x);
  const scan = ramp(t, m.scan, 1.2, (x) => x);
  const pull = ramp(t, m.pull, 1.0, easeInOut);
  const sickSet = new Set(RARE_SICK), fpSet = new Set(RARE_FP);
  const state = (i: number): DotState => {
    if (sickSet.has(i)) return { color: L.bone, ring: scan > 0.3 ? 1 : 0, opacity: 1 - pull };
    if (fpSet.has(i)) return { color: G, ring: scan > 0.7 ? 1 : 0, opacity: 1 - pull, grey: true };
    return { color: G, ring: 0, grey: true };
  };
  const calcs: [number, React.ReactNode][] = [
    [0.5, <>1000 × 0,1% = <span style={{ color: L.bone }}>1 հիվանդ</span></>],
    [m.scan + 0.6, <>999 × 1% ≈ <span style={{ color: L.air }}>10 կեղծ դրական</span></>],
  ];
  const ci = current(t, calcs.map((c) => c[0]), m.result);
  return (
    <Bg>
      <TitleBar y={292} on={ramp(t, 0.2, 0.4)} size={44}>1000-ից 1 հիվանդ</TitleBar>
      <Grid fill={fill} state={state} dim={pull} />
      {calcs.map(([s, node], k) => <Calc key={k} on={k === ci ? ramp(t, s, 0.3) : 0}>{node}</Calc>)}
      {pull > 0
        ? [...RARE_SICK, ...RARE_FP].map((i, k) => {
            const tx = 200 + (k % 6) * 136, ty = 500 + Math.floor(k / 6) * 140;
            return <Person key={i} x={lerp(dotX(i), tx, pull)} y={lerp(dotY(i), ty, pull)} size={lerp(18, 72, pull)} color={k === 0 ? L.bone : G} ring={1} />;
          })
        : null}
      <Big text={<><span style={{ color: L.bone }}>1</span> / 11 ≈ <span style={{ color: L.hot }}>9%</span></>} on={ramp(t, m.result, 0.5)} y={860} size={96} />
    </Bg>
  );
};

// retest: the 20 positives tested again; the sick stay positive, the healthy almost never are twice
const Retest: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  const G = healthy(L);
  const scan = ramp(t, m.again + 0.4, 1.4, (x) => x);
  const fade = ramp(t, m.healthy + 1.0, 1.0);
  const hiv = ramp(t, m.hiv, 0.4);
  const result = ramp(t, m.result, 0.4);
  return (
    <Bg>
      <TitleBar y={292} on={ramp(t, 0.1, 0.4)} size={44}>20 դրական՝ ևս մեկ անգամ</TitleBar>
      <SourceLine text={src("retest")} on={result * (1 - hiv)} y={1110} />
      {Array.from({ length: 20 }, (_, k) => {
        const red = k < 10;
        const ring = red ? 1 : 1 - fade;
        return <Person key={k} x={230 + (k % 10) * 69} y={460 + Math.floor(k / 10) * 130} color={red ? L.bone : G} ring={ring} opacity={ramp(t, 0.2, 0.4)} size={64} />;
      })}
      {scan > 0 && scan < 1 ? <div style={{ position: "absolute", left: 170, width: 740, top: lerp(400, 640, scan), height: 8, borderRadius: 4, background: L.air, boxShadow: `0 0 18px ${L.air}` }} /> : null}
      <Lbl text="հիվանդները՝ նորից դրական" x={540} y={385} size={32} weight={800} color={L.bone} width={700} opacity={ramp(t, m.sickAgain, 0.4) * (1 - result)} />
      <Calc on={ramp(t, m.healthy + 0.6, 0.3) * (1 - result)} y={740}>10 × 1% = <span style={{ color: L.air }}>0,1 մարդ</span></Calc>
      <Big text={<span style={{ color: L.hot }}>≈ 99%</span>} on={result * (1 - hiv)} y={760} size={110} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 790, textAlign: "center", opacity: hiv, transform: `scale(${0.9 + 0.1 * hiv})` }}>
        <span style={{ display: "inline-block", padding: "20px 34px", borderRadius: 26, background: L.panel, border: `${L.lineW}px solid ${L.air}`, fontFamily: FONT, fontSize: 38, fontWeight: 850, color: L.ink }}>ՄԻԱՎ՝ դրականը հաստատում են լրացուցիչ թեստերով</span>
      </div>
    </Bg>
  );
};

const Formula: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const L = useLook();
  return (
    <Bg>
      <TitleBar y={300} on={ramp(t, 0.2, 0.4)} size={54}>Բայեսի բանաձև</TitleBar>
      <div style={{ position: "absolute", left: 110, width: 860, top: 460, padding: "40px 20px", borderRadius: 32, background: L.panel, border: `${L.lineW}px solid ${L.headLine}`, textAlign: "center", opacity: ramp(t, 0.6, 0.5), boxSizing: "border-box" }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 60, color: L.ink }}>P(D | +) = <span style={{ display: "inline-block", verticalAlign: "middle", textAlign: "center" }}><span style={{ display: "block", borderBottom: `4px solid ${L.ink}`, padding: "0 10px" }}>P(+ | D) · P(D)</span><span style={{ display: "block" }}>P(+)</span></span></div>
        <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 700, color: L.dim, marginTop: 24 }}>D՝ հիվանդ է, +՝ թեստը դրական է</div>
        <div style={{ fontFamily: FONT, fontSize: 56, fontWeight: 900, color: L.hot, marginTop: 20, opacity: ramp(t, m.update, 0.5) }}>= 10 / 20 = 50%</div>
      </div>
      <Lbl text="սկսիր տարածվածությունից, հետո թարմացրու" x={540} y={1000} size={36} weight={800} opacity={ramp(t, m.update, 0.5)} width={900} />
    </Bg>
  );
};

const Takeaway: React.FC = () => {
  const t = useT();
  const L = useLook();
  const G = healthy(L);
  const sickSet = new Set(SICK);
  return (
    <Bg>
      <Grid fill={1} state={(i) => ({ color: sickSet.has(i) ? L.bone : G, ring: 0, opacity: sickSet.has(i) ? 1 : 0.3 })} />
      <TitleBar y={940} on={ramp(t, 0.3, 0.6)} size={48} lines={2}>Որքա՞ն <span style={{ color: L.hot }}>հազվադեպ</span> է այն, ինչ փնտրում ենք</TitleBar>
    </Bg>
  );
};

type G = { keys: string[]; render: (dur: number) => React.ReactNode };
const GROUPS: G[] = [
  { keys: ["hook"], render: () => {
    const g0 = S.beat("hook").start;
    return <Hook m={{ test: rel(g0, S.at("hook", "Թեստը")), result: rel(g0, S.at("hook", "պատասխանը")), q: rel(g0, S.at("hook", "Ո՞")) }} />;
  } },
  { keys: ["guess"], render: () => {
    const g0 = S.beat("guess").start;
    return <Guess m={{ doctors: rel(g0, S.at("guess", "Նման")), real: rel(g0, S.at("guess", "Իսկ")), count: rel(g0, S.at("guess", "Հաշվենք")) }} />;
  } },
  { keys: ["crowd", "meaning", "test_sick", "test_healthy", "reveal"], render: () => {
    const g0 = S.beat("crowd").start;
    return <CrowdMain m={{
      sick: rel(g0, S.at("crowd", "Հիվանդությունը")), sickCount: rel(g0, S.at("crowd", "Ուրեմն")),
      meaning: rel(g0, S.beat("meaning").start), scan: rel(g0, S.at("test_sick", "Տասը")) - 0.3,
      healthyAll: rel(g0, S.at("test_healthy", "Բայց")), fp: rel(g0, S.at("test_healthy", "Նրանց")),
      pull: rel(g0, S.at("reveal", "Քսան")), result: rel(g0, S.at("reveal", "Այսինքն")),
    }} />;
  } },
  { keys: ["why"], render: () => {
    const g0 = S.beat("why").start;
    return <Why m={{ slice: rel(g0, S.at("why", "Թեստի")) }} />;
  } },
  { keys: ["rarer"], render: () => {
    const g0 = S.beat("rarer").start;
    return <Rarer m={{ scan: rel(g0, S.at("rarer", "Հիվանդ")), pull: rel(g0, S.at("rarer", "Դրական")), result: rel(g0, S.at("rarer", "Դրական")) + 1.4 }} />;
  } },
  { keys: ["retest"], render: () => {
    const g0 = S.beat("retest").start;
    return <Retest m={{
      again: rel(g0, S.at("retest", "Դրական")), sickAgain: rel(g0, S.at("retest", "Հիվանդները")), healthy: rel(g0, S.at("retest", "Իսկ")),
      result: rel(g0, S.at("retest", "Եթե")), hiv: rel(g0, S.at("retest", "բժիշկները")),
    }} />;
  } },
  { keys: ["formula"], render: () => {
    const g0 = S.beat("formula").start;
    return <Formula m={{ update: rel(g0, S.at("formula", "Սկսիր")) }} />;
  } },
  { keys: ["takeaway"], render: () => <Takeaway /> },
];

export const Bayes: React.FC<{ look: string }> = ({ look }) => {
  const L = lookOf(look);
  return (
    <LookCtx.Provider value={L}>
      <AbsoluteFill style={{ background: L.bg }}>
        {GROUPS.map((g) => {
          const from = Math.round(S.beat(g.keys[0]).start * BAYES_FPS);
          const len = Math.round(S.slotEnd(g.keys[g.keys.length - 1], TAIL_S) * BAYES_FPS) - from;
          return (
            <Sequence key={g.keys[0]} name={g.keys.join("+")} from={from} durationInFrames={len}>
              {g.render(len / BAYES_FPS)}
            </Sequence>
          );
        })}
        <Sequence from={Math.round(EC.from * BAYES_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
        <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={L} />
        <Audio src={staticFile(`bayes_test/${S.audio}`)} />
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
