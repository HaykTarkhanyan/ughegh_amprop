// "Bulls and Cows" («Կովիկներ ու ցուլիկներ», 9:16 Short, draft for review; DECISIONS #28).
// The rules on digit tiles with the Twemoji ox (bull, 1f402) and cow (1f404), one real game watched with the secret
// visible (1023: 1234, 5678, 0124, 0213, 1023, from tools/non_essential/bulls_cows_example.py), the candidate counter
// 5040 -> 72 -> 12 -> 1, the 5.2-guess fact with a photo of Mastermind pegs (CC0, bulls_cows/assets/credits.json),
// and the close. Moments are tied to the narration's words.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import TL from "../data/bulls_cows.json";
import { C, FONT, easeInOut, groupDigits, lerp, pop, ramp } from "../theme";
import { Backdrop, CheckMark, CrossMark, EyeIcon, FunFace, Label } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { SourceLine, Title, rel, useT } from "./parts";

const S = loadTimeline(TL, "bulls_cows", "portrait");
export const BC_FPS = 30;
const TAIL_S = 1.2;
export const BC_FRAMES = Math.ceil((S.duration + TAIL_S) * BC_FPS);

const BULL = staticFile("bulls_cows/1f402.svg");
const COW = staticFile("bulls_cows/1f404.svg");
const EDGE = "#2B2F38";

// ---------- pieces ----------
type Mark = "bull" | "cow" | "miss" | "bad" | "good" | null;
const markColor = (m: Mark) => (m === "bull" || m === "good" ? C.orange : m === "cow" ? C.blue : m === "bad" ? C.red : EDGE);

// one digit tile; d undefined = face down ("?"); the badge (ox or cow) sits on the top-right corner
const Tile: React.FC<{ x: number; y: number; d?: string; w?: number; on?: number; mark?: Mark; markOn?: number }> = ({ x, y, d, w = 120, on = 1, mark = null, markOn = 0 }) => {
  const h = w * 1.17;
  const s = Math.min(1, on);
  const active = markOn > 0.3 ? mark : null;
  const badge = mark === "bull" ? BULL : mark === "cow" ? COW : null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: s, transform: `scale(${0.8 + 0.2 * s})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.18, background: C.panel, border: `${Math.max(3, w * 0.03)}px solid ${markColor(active)}`, boxSizing: "border-box",
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: w * 0.62, fontWeight: 800,
        color: d === undefined ? C.grey : active === "miss" ? C.grey : C.ink }}>
        {d === undefined ? "?" : d}
      </div>
      {badge && markOn > 0 ? (
        <Img src={badge} style={{ position: "absolute", width: w * 0.55, height: w * 0.55, right: -w * 0.22, top: -w * 0.26, opacity: Math.min(1, markOn), transform: `scale(${Math.min(1.15, markOn)})` }} />
      ) : null}
    </div>
  );
};

// a row of four tiles; marks[i] lights at markAt[i] (seconds, scene time)
const Row: React.FC<{ t: number; x: number; y: number; digits?: string; w?: number; gap?: number; on: number; marks?: Mark[]; markAt?: number[] }> = ({ t, x, y, digits, w = 120, gap = 20, on, marks = [], markAt = [] }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <Tile key={i} x={x + i * (w + gap)} y={y} w={w} d={digits ? digits[i] : undefined} on={on}
        mark={marks[i] ?? null} markOn={markAt[i] !== undefined ? Math.min(1.15, pop(t, markAt[i], 10, 0.55)) : 0} />
    ))}
  </>
);

// the answer: "1 [ox]  2 [cow]"; q = a pulsing question mark instead
const Answer: React.FC<{ x: number; y: number; bulls?: number; cows?: number; on: number; q?: boolean; t?: number; size?: number }> = ({ x, y, bulls = 0, cows = 0, on, q = false, t = 0, size = 64 }) => (
  <div style={{ position: "absolute", left: x, top: y, height: size * 1.4, display: "flex", alignItems: "center", gap: size * 0.25, opacity: Math.min(1, on), transform: `scale(${0.85 + 0.15 * Math.min(1, on)})`, transformOrigin: "0% 50%",
    fontFamily: FONT, fontSize: size, fontWeight: 800, color: C.ink }}>
    {q ? (
      <span style={{ color: C.orange, opacity: 0.6 + 0.4 * Math.sin(t * 6) }}>?</span>
    ) : (
      <>
        <span>{bulls}</span><Img src={BULL} style={{ width: size * 1.05, height: size * 1.05 }} />
        <span style={{ marginLeft: size * 0.3 }}>{cows}</span><Img src={COW} style={{ width: size * 1.05, height: size * 1.05 }} />
      </>
    )}
  </div>
);

const Icon: React.FC<{ src: string; x: number; y: number; size: number; on: number }> = ({ src, x, y, size, on }) => (
  <Img src={src} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, on), transform: `scale(${Math.min(1.15, on)})` }} />
);

// ---------- hook + secret: the title, four face-down cards, then valid and invalid secrets ----------
const Intro: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const x0 = (1080 - (4 * 120 + 3 * 20)) / 2;
  const phase = t < m.valid ? 0 : t < m.repeat ? 1 : t < m.zero ? 2 : 3;
  const shown = ["", "4196", "1123", "0827"][phase];
  const marks: Mark[][] = [[], [], ["bad", "bad", null, null], ["good", null, null, null]];
  const flip = phase === 0 ? 1 : pop(t, [0, m.valid, m.repeat, m.zero][phase], 10, 0.6);
  return (
    <Backdrop>
      <Title text={<><span style={{ color: C.blue }}>Կովիկներ</span> ու <span style={{ color: C.orange }}>ցուլիկներ</span></>} on={ramp(t, m.name - 0.2, 0.5)} y={300} size={56} />
      <Icon src={COW} x={250} y={500} size={170} on={pop(t, m.name, 9, 0.5)} />
      <Icon src={BULL} x={830} y={500} size={170} on={pop(t, m.name + 0.35, 9, 0.5)} />
      <Row t={t} x={x0} y={660} digits={phase === 0 ? undefined : shown} on={phase === 0 ? ramp(t, 0.1, 0.4) : flip} marks={marks[phase]} markAt={[m.repeat + 0.3, m.repeat + 0.3, 0, 0].map((v, i) => (phase === 3 && i === 0 ? m.zero + 0.3 : v))} />
      <Label text="4 տարբեր թվանշան" x={540} y={880} size={44} weight={800} opacity={ramp(t, m.secret, 0.4)} />
      <div style={{ position: "absolute", left: 490, top: 960, opacity: phase === 0 ? 0 : Math.min(1, flip) }}>
        {phase === 2 ? <CrossMark size={100} progress={ramp(t, m.repeat + 0.2, 0.4)} /> : <CheckMark size={100} progress={ramp(t, [0, m.valid, 0, m.zero][phase] + 0.2, 0.4)} />}
      </div>
    </Backdrop>
  );
};

// ---------- the scoring rule on a small example: secret 4196, guess 4712 -> 1 bull, 1 cow ----------
const Legend: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const x0 = (1080 - (4 * 120 + 3 * 20)) / 2;
  const only = ramp(t, m.only, 0.5);
  const fade = 1 - only;
  const arrowOn = ramp(t, m.cow + 0.3, 0.6) * fade;
  // the cow arrow: from the guess's 1 (slot 3) up to the secret's 1 (slot 2)
  const ax = (i: number) => x0 + i * 140 + 60;
  return (
    <Backdrop>
      <div style={{ position: "absolute", left: x0 - 110, top: 392 }}><EyeIcon size={80} color={C.dim} /></div>
      <Label text="գաղտնի թիվը" x={540} y={330} size={30} color={C.dim} />
      <Row t={t} x={x0} y={380} digits="4196" on={ramp(t, 0.1, 0.4)} marks={["good", "good", null, null]} markAt={[m.bull + 0.2, m.cow + 0.2]} />
      <Label text="քո տարբերակը" x={540} y={600} size={30} color={C.dim} opacity={ramp(t, m.guess, 0.4)} />
      <Row t={t} x={x0} y={650} digits="4712" on={ramp(t, m.guess + 0.2, 0.4)} marks={["bull", "miss", "cow", "miss"]} markAt={[m.bull, m.cow + 0.8, m.cow, m.cow + 0.8]} />
      <svg width="1080" height="300" viewBox="0 0 1080 300" style={{ position: "absolute", left: 0, top: 500, opacity: arrowOn }}>
        <path d={`M ${ax(2)} 150 C ${ax(2)} 90, ${ax(1)} 90, ${ax(1)} 60`} fill="none" stroke={C.blue} strokeWidth="7" strokeLinecap="round" />
        <path d={`M ${ax(1) - 14} 76 L ${ax(1)} 56 L ${ax(1) + 14} 76`} fill="none" stroke={C.blue} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* the two rules, each with its icon */}
      <div style={{ position: "absolute", left: 150, top: 870, display: "flex", alignItems: "center", gap: 20, opacity: ramp(t, m.bull, 0.4) }}>
        <Img src={BULL} style={{ width: 80, height: 80 }} />
        <span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 750, color: C.ink }}>ճիշտ տեղում՝ <span style={{ color: C.orange }}>ցուլիկ</span></span>
      </div>
      <div style={{ position: "absolute", left: 150, top: 970, display: "flex", alignItems: "center", gap: 20, opacity: ramp(t, m.cow, 0.4) }}>
        <Img src={COW} style={{ width: 80, height: 80 }} />
        <span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 750, color: C.ink }}>սխալ տեղում՝ <span style={{ color: C.blue }}>կովիկ</span></span>
      </div>
      {/* only the counts are told: the per-digit hints fade, the answer stays */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `rgba(14,15,18,${0.55 * only})` }} />
      <Answer x={360} y={650} bulls={1} cows={1} on={ramp(t, m.only + 0.3, 0.4)} size={84} />
      <Label text="միայն քանակը" x={540} y={800} size={40} weight={800} color={C.orange} opacity={ramp(t, m.only + 0.5, 0.4)} />
    </Backdrop>
  );
};

// ---------- win: four bulls, then the roles swap and the fewer guesses win ----------
const Win: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const swap = ramp(t, m.roles, 1.0, easeInOut);
  const crown = ramp(t, m.wins, 0.4);
  return (
    <Backdrop>
      {[0, 1, 2, 3].map((i) => <Icon key={i} src={BULL} x={255 + i * 190} y={430} size={150} on={pop(t, m.bulls - 0.3 + i * 0.15, 10, 0.55)} />)}
      <Label text="4 ցուլիկ՝ հաղթանակ" x={540} y={560} size={48} weight={800} color={C.orange} opacity={ramp(t, m.bulls, 0.4)} />
      {(["you", "friend"] as const).map((k, i) => {
        const x = lerp(i === 0 ? 300 : 780, i === 0 ? 780 : 300, swap);
        const tries = i === 0 ? 7 : 5;
        const winner = tries === 5;
        return (
          <div key={k} style={{ position: "absolute", left: x - 90, top: 700, width: 180, textAlign: "center", opacity: ramp(t, m.roles - 0.3, 0.4) }}>
            <FunFace kind={k} size={180} ring={winner && crown > 0.5 ? C.orange : EDGE} />
            <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 800, color: winner && crown > 0.5 ? C.orange : C.ink, marginTop: 10, opacity: ramp(t, m.roles + 0.9, 0.4) }}>{tries} փորձ</div>
            {winner ? <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.orange, opacity: crown, marginTop: 6 }}>հաղթում է</div> : null}
          </div>
        );
      })}
    </Backdrop>
  );
};

// ---------- the example game: secret 1023 visible, five rows, the digit strip, the counter ----------
const ROWS: { digits: string; bulls: number; cows: number }[] = [
  { digits: "1234", bulls: 1, cows: 2 },
  { digits: "5678", bulls: 0, cows: 0 },
  { digits: "0124", bulls: 1, cows: 2 },
  { digits: "0213", bulls: 1, cows: 3 },
  { digits: "1023", bulls: 4, cows: 0 },
];
const Board: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const W = 96, GAP = 14, X0 = 110, Y0 = 450, DY = 125;
  const rowAt = [m.row1, m.row2, m.row3, m.row4, m.row5];
  const ansAt = [m.a1, m.a2, m.row3 + 0.6, m.row4 + 0.6, m.row5 + 0.5];
  const counts: [number, number][] = [[m.start, 5040], [m.n72, 72], [m.n12, 12], [m.n1, 1]];
  const ci = counts.filter(([at]) => t >= at).length - 1;
  const strip = ramp(t, m.a2 + 0.3, 0.5) * (1 - ramp(t, m.start - 0.4, 0.4));
  const win = ramp(t, m.row5 + 0.6, 0.5);
  return (
    <Backdrop>
      {/* the secret, seen only by us */}
      <div style={{ position: "absolute", left: X0, top: 240, display: "flex", alignItems: "center", gap: 14, opacity: ramp(t, m.secret, 0.4) }}>
        <EyeIcon size={54} color={C.dim} />
        <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 650, color: C.dim }}>գաղտնի թիվը</span>
      </div>
      <Row t={t} x={X0} y={290} digits="1023" w={84} gap={12} on={ramp(t, m.secret, 0.4)} marks={win > 0 ? ["good", "good", "good", "good"] : []} markAt={win > 0 ? [m.row5 + 0.6, m.row5 + 0.6, m.row5 + 0.6, m.row5 + 0.6] : []} />
      {/* the counter of numbers that still fit */}
      {ci >= 0 ? (
        <div style={{ position: "absolute", left: 640, top: 250, width: 340, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 650, color: C.dim }}>հնարավոր թվեր</div>
          <div style={{ fontFamily: FONT, fontSize: 92, fontWeight: 900, color: ci === 3 ? C.orange : C.ink, fontVariantNumeric: "tabular-nums", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(t, counts[ci][0], 10, 0.55))})` }}>{groupDigits(counts[ci][1])}</div>
        </div>
      ) : null}
      {ROWS.map((r, i) => {
        if (t < rowAt[i] - 0.05) return null;
        const marks: Mark[] = i === 0 ? ["bull", "cow", "cow", "miss"] : i === 4 ? ["bull", "bull", "bull", "bull"] : [];
        const markAt = i === 0 ? [m.b1, m.c1, m.c1 + 0.25, m.c1 + 0.6] : i === 4 ? [m.row5 + 0.3, m.row5 + 0.4, m.row5 + 0.5, m.row5 + 0.6] : [];
        const y = Y0 + i * DY;
        const asking = i === 1 && t >= m.ask - 0.2 && t < m.a2;
        return (
          <React.Fragment key={i}>
            <Row t={t} x={X0} y={y} digits={r.digits} w={W} gap={GAP} on={pop(t, rowAt[i], 10, 0.6)} marks={marks} markAt={markAt} />
            {asking ? <Answer x={640} y={y + 8} on={1} q t={t} /> : null}
            {t >= ansAt[i] ? <Answer x={600} y={y + 8} bulls={r.bulls} cows={r.cows} on={ramp(t, ansAt[i], 0.3)} /> : null}
          </React.Fragment>
        );
      })}
      {/* after 5678: the digit strip 0-9; 5-8 out, 1-4 hold three, 9 or 0 is the fourth */}
      {strip > 0 ? (
        <div style={{ position: "absolute", left: 130, top: 830, opacity: strip }}>
          {Array.from({ length: 10 }, (_, d) => {
            const out = d >= 5 && d <= 8 ? ramp(t, m.cross, 0.4) : 0;
            const three = d >= 1 && d <= 4 ? ramp(t, m.three, 0.4) : 0;
            const either = d === 9 || d === 0 ? ramp(t, m.either, 0.4) : 0;
            const pos = d === 0 ? 9 : d - 1; // order 1 2 3 4 5 6 7 8 9 0, so 9 and 0 sit together
            return (
              <div key={d} style={{ position: "absolute", left: pos * 82, top: 0, width: 70, height: 84, borderRadius: 14, background: C.panel, boxSizing: "border-box",
                border: `3px solid ${either > 0.5 ? C.orange : three > 0.5 ? C.ink : EDGE}`, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: FONT, fontSize: 48, fontWeight: 800, color: out > 0.5 ? C.grey : C.ink }}>
                {d}
                {out > 0 ? <div style={{ position: "absolute", left: 6, top: 38, width: 58 * out, height: 7, borderRadius: 4, background: C.red, transform: "rotate(-35deg)", transformOrigin: "0 50%" }} /> : null}
              </div>
            );
          })}
          <Label text="3-ը սրանցից" x={150} y={100} size={30} weight={750} width={320} opacity={ramp(t, m.three + 0.2, 0.4)} />
          <Label text="մեկը սրանցից" x={732} y={100} size={30} weight={750} color={C.orange} width={300} opacity={ramp(t, m.either + 0.2, 0.4)} />
        </div>
      ) : null}
    </Backdrop>
  );
};

// ---------- the fact: one game vs the best average, then Mastermind ----------
const Fact: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const toPhoto = ramp(t, m.mm - 0.2, 0.5);
  const bar = (y: number, label: string, value: number, shown: string, color: string, on: number) => (
    <div style={{ position: "absolute", left: 110, top: y, width: 860, opacity: on * (1 - toPhoto) }}>
      <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 650, color: C.dim, marginBottom: 10 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ height: 56, width: (value / 6) * 640 * ramp(t, 0, 1) * Math.min(1, on), borderRadius: 14, background: color }} />
        <span style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color }}>{shown}</span>
      </div>
    </div>
  );
  return (
    <Backdrop>
      <SourceLine text="Tanaka, 1996; Mastermind: Meirowitz, 1970" on={ramp(t, 0.2, 0.4)} />
      <Title text={<>լավագույն ռազմավարություն՝ միջինում <span style={{ color: C.orange }}>5,2 փորձ</span></>} on={ramp(t, m.best, 0.4) * (1 - toPhoto)} y={230} size={44} />
      {bar(420, "մեր խաղը (մեկ խաղ)", 5, "5", C.blue, ramp(t, m.ours, 0.4))}
      {bar(580, "լավագույն ռազմավարություն՝ միջինը բոլոր 5040 թվերով", 5.2, "5,2", C.orange, ramp(t, m.best, 0.4))}
      <div style={{ position: "absolute", left: 110, top: 790, display: "flex", alignItems: "center", gap: 18, opacity: ramp(t, m.proved, 0.4) * (1 - toPhoto) }}>
        <CheckMark size={80} progress={ramp(t, m.proved + 0.1, 0.4)} />
        <span style={{ fontFamily: FONT, fontSize: 38, fontWeight: 800, color: C.ink }}>ապացուցված է՝ ավելի լավը չկա</span>
      </div>
      <div style={{ position: "absolute", left: 160, top: 300, width: 760, opacity: toPhoto, transform: `scale(${0.92 + 0.08 * toPhoto})`, transformOrigin: "50% 0%" }}>
        <Img src={staticFile("bulls_cows/mastermind.jpg")} style={{ width: 760, height: 570, objectFit: "cover", borderRadius: 24, border: `3px solid ${EDGE}` }} />
        <div style={{ textAlign: "center", fontFamily: FONT, fontSize: 40, fontWeight: 800, color: C.ink, marginTop: 24 }}>Mastermind, 1970</div>
        <div style={{ textAlign: "center", fontFamily: FONT, fontSize: 32, fontWeight: 650, color: C.dim, marginTop: 8 }}>թվանշանների փոխարեն՝ գույներ</div>
      </div>
    </Backdrop>
  );
};

// ---------- close: fresh face-down cards, your turn ----------
const Close: React.FC = () => {
  const t = useT();
  const x0 = (1080 - (4 * 120 + 3 * 20)) / 2;
  return (
    <Backdrop glow="rgba(242,168,0,0.12)">
      <Icon src={COW} x={250} y={470} size={150} on={pop(t, 0.2, 9, 0.5)} />
      <Icon src={BULL} x={830} y={470} size={150} on={pop(t, 0.4, 9, 0.5)} />
      <Row t={t} x={x0} y={600} on={ramp(t, 0.1, 0.4)} />
      <Title text="Քո հերթն է" on={ramp(t, 0.5, 0.5)} y={860} size={70} />
    </Backdrop>
  );
};

// each group: its name, its start (first beat) and end (the next group's start, or the end plus the tail), literal keys
type G = { name: string; from: number; to: number; render: () => React.ReactNode };
const GROUPS: G[] = [
  { name: "hook+secret", from: S.beat("hook").start, to: S.slotEnd("secret", TAIL_S), render: () => {
    const g0 = S.beat("hook").start;
    return <Intro m={{ name: rel(g0, S.at("hook", "Կովիկներ")), secret: rel(g0, S.beat("secret").start), valid: rel(g0, S.at("secret", "Թիվը")),
      repeat: rel(g0, S.at("secret", "բոլոր")), zero: rel(g0, S.at("secret", "Զրոն")) }} />;
  } },
  { name: "score", from: S.beat("score").start, to: S.slotEnd("score", TAIL_S), render: () => {
    const g0 = S.beat("score").start;
    return <Legend m={{ guess: rel(g0, S.at("score", "Դու")), bull: rel(g0, S.at("score", "ցուլիկ")), cow: rel(g0, S.at("score", "կովիկ")), only: rel(g0, S.at("score", "Բայց")) }} />;
  } },
  { name: "win", from: S.beat("win").start, to: S.slotEnd("win", TAIL_S), render: () => {
    const g0 = S.beat("win").start;
    return <Win m={{ bulls: rel(g0, S.at("win", "ցուլիկ")), roles: rel(g0, S.at("win", "դերերը")), wins: rel(g0, S.at("win", "հաղթում")) }} />;
  } },
  { name: "first+second+nothing+narrow", from: S.beat("first").start, to: S.slotEnd("narrow", TAIL_S), render: () => {
    const g0 = S.beat("first").start;
    return <Board m={{
      secret: rel(g0, S.at("first", "Գաղտնի")), row1: rel(g0, S.at("first", "Առաջին")), b1: rel(g0, S.at("first", "Մեկն")), c1: rel(g0, S.at("first", "Երկուսն")), a1: rel(g0, S.at("first", "կովիկ")),
      row2: rel(g0, S.at("second", "Երկրորդ")), ask: rel(g0, S.at("second", "Կանգնեցրու")),
      a2: rel(g0, S.beat("nothing").start), cross: rel(g0, S.at("nothing", "հինգից")), three: rel(g0, S.at("nothing", "Իսկ")), either: rel(g0, S.at("nothing", "չորրորդը")),
      start: rel(g0, S.at("narrow", "Սկզբում")), n72: rel(g0, S.at("narrow", "72")), row3: rel(g0, S.at("narrow", "երրորդից")), n12: rel(g0, S.at("narrow", "12")),
      row4: rel(g0, S.at("narrow", "չորրորդից")), n1: rel(g0, S.at("narrow", "ընդամենը")), row5: rel(g0, S.at("narrow", "Հինգերորդ")),
    }} />;
  } },
  { name: "fact", from: S.beat("fact").start, to: S.slotEnd("fact", TAIL_S), render: () => {
    const g0 = S.beat("fact").start;
    return <Fact m={{ ours: rel(g0, S.at("fact", "Մեր")), best: rel(g0, S.at("fact", "լավագույն")), proved: rel(g0, S.at("fact", "ապացուցված")), mm: rel(g0, S.at("fact", "Մաստերմայնդ")) }} />;
  } },
  { name: "close", from: S.beat("close").start, to: S.slotEnd("close", TAIL_S), render: () => <Close /> },
];

export const BullsCows: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {GROUPS.map((g) => {
      const from = Math.round(g.from * BC_FPS);
      const len = Math.round(g.to * BC_FPS) - from;
      return (
        <Sequence key={g.name} name={g.name} from={from} durationInFrames={len}>
          {g.render()}
        </Sequence>
      );
    })}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`bulls_cows/${S.audio}`)} />
  </AbsoluteFill>
);
