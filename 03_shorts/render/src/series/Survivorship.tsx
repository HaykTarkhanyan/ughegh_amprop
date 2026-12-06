// "Survivorship bias" (9:16 Short, the series' pilot; moved here from the frozen bake-off project on 2026-12-04 so it
// gets the series captions, timeline checks and render settings). Hayk's review of the v2 render (2026-12-04): the
// reveal shows thousands of broken fridges and only a few survivors; the old-songs beat is a "time sieve"; the
// dropouts beat shows Jobs and Gates themselves (Commons photos, credits in pilot_survivorship/assets/credits.json).
// The name of the bias is Hayk's «Փրկվածի մոլորություն» (style guide A85), not the earlier «Վերապրողի սխալ».
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile } from "remotion";
import TL from "../data/pilot_survivorship.json";
import BOMBER from "../data/pilot_survivorship_bomber.json";
import { C, FONT, pop, ramp } from "../theme";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { useT } from "./parts";
import { SubscribeEnd, endCardTiming } from "./kit";

const S = loadTimeline(TL, "pilot_survivorship", "portrait");
export const SURV_FPS = 30;
// the subscribe end card after the last word (DECISIONS #39; Hayk, 2026-12-05: add it to the Shorts he approved)
const EC = endCardTiming(S.beats);
const TAIL_S = EC.total - S.duration;
export const SURV_FRAMES = Math.ceil(EC.total * SURV_FPS);
const DIR = "pilot_survivorship";
const img = (f: string) => staticFile(`${DIR}/${f}`);
// seconds from the start of beat `key` to its word starting with `prefix`
const at = (key: string, prefix: string, nth?: number) => S.at(key, prefix, nth) - S.beat(key).start;

const L = {
  zoo: "ԶԻԼ սառնարան, Երևանի կենդանաբանական այգի",
  factory: "ԶԻԼ-ի գործարանը, Մոսկվա, 1966",
  modern: "5 տարի",
  title: "Փրկվածի մոլորություն", // Hayk, 2026-12-04 (style guide A85; O13 closed)
  titleEn: "survivorship bias",
  illustration: "նկարազարդում",
  wald: "Աբրահամ Վալդ",
  waldYears: "1902-1950",
  years: "90",
  yearsWord: "տարի",
  jobs: "Սթիվ Ջոբս",
  gates: "Բիլ Գեյթս",
  then: "1980",
  now: "այսօր",
  sieve: "ժամանակ",
  both: "լավն էլ, վատն էլ",
};
const CARD = "#F4F1EA";

// ---------- small parts (from the bake-off's parts.tsx) ----------
const Pill: React.FC<{ text: string; top: number; opacity: number }> = ({ text, top, opacity }) => (
  <div style={{ position: "absolute", top, left: 150, right: 150, display: "flex", justifyContent: "center", opacity }}>
    <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 600, color: C.ink, background: "rgba(14,15,18,0.78)", lineHeight: 1.25, padding: "12px 26px", borderRadius: 28, maxWidth: 700, textAlign: "center" }}>{text}</div>
  </div>
);

const Fridge: React.FC<{ w: number; h: number; color: string; style?: React.CSSProperties }> = ({ w, h, color, style }) => (
  <div style={{ width: w, height: h, borderRadius: w * 0.14, background: color, position: "relative", ...style }}>
    <div style={{ position: "absolute", top: "36%", left: "7%", right: "7%", height: Math.max(2, h * 0.02), background: "rgba(0,0,0,0.28)" }} />
    <div style={{ position: "absolute", top: "14%", left: "12%", width: Math.max(3, w * 0.06), height: "14%", borderRadius: 4, background: "rgba(0,0,0,0.35)" }} />
    <div style={{ position: "absolute", top: "44%", left: "12%", width: Math.max(3, w * 0.06), height: "16%", borderRadius: 4, background: "rgba(0,0,0,0.35)" }} />
  </div>
);

const Person: React.FC<{ s: number; color: string; style?: React.CSSProperties }> = ({ s, color, style }) => (
  <div style={{ width: s, height: s * 1.5, position: "relative", ...style }}>
    <div style={{ position: "absolute", left: s * 0.28, top: 0, width: s * 0.44, height: s * 0.44, borderRadius: "50%", background: color }} />
    <div style={{ position: "absolute", left: 0, top: s * 0.52, width: s, height: s * 0.98, borderRadius: `${s * 0.5}px ${s * 0.5}px ${s * 0.16}px ${s * 0.16}px`, background: color }} />
  </div>
);

const Shade: React.FC<{ opacity: number }> = ({ opacity }) => <AbsoluteFill style={{ background: "#000", opacity }} />;
// darkens the bottom of a photo so the captions stay readable
const CaptionScrim = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.78) 68%, rgba(0,0,0,0.6) 100%)" }} />
);
// the dark scenes: a faint grid and a glow that run to the bottom edge, so the frame is not empty black under the captions
const Backdrop2 = () => (
  <AbsoluteFill style={{
    background: `radial-gradient(ellipse 80% 45% at 50% 38%, rgba(242,168,0,0.14), transparent 72%),
      repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 60px),
      repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 60px),
      linear-gradient(180deg, #15171C, #0B0C0F)`,
  }} />
);

// a vinyl record; `gold` = a song still played today
const Record: React.FC<{ size: number; gold: boolean; style?: React.CSSProperties }> = ({ size, gold, style }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%", ...style,
    background: `radial-gradient(circle, ${gold ? C.orange : "#6E737C"} 0 17%, #0E0F12 18% 21%, #26282D 22% 30%, #1B1D21 31% 40%, #26282D 41% 52%, #1B1D21 53% 100%)`,
  }} />
);

// ---------- beat 1: the hook ----------
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const q = at("hook", "քոնը");
  const crack = ramp(t, q + 0.5, 0.5);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Img src={img("zil_yerevan_zoo.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", scale: String(interpolate(t, [0, dur], [1, 1.08])) }} />
      <CaptionScrim />
      <Shade opacity={0.45 * ramp(t, q, 0.4)} />
      <Pill text={L.zoo} top={300} opacity={ramp(t, 0.3, 0.5)} />
      <div style={{ position: "absolute", left: 500, top: 430, translate: `${(1 - ramp(t, q, 0.5)) * 640}px 0px`, scale: "1.3", transformOrigin: "top left" }}>
        <Fridge w={260} h={460} color="#E4E7EB" />
        <svg width={260} height={460} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M130 30 L110 120 L150 190 L118 280 L156 360 L128 440" fill="none" stroke={C.red} strokeWidth={10}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={520} strokeDashoffset={520 * (1 - crack)} />
        </svg>
        <div style={{ marginTop: 18, textAlign: "center", fontFamily: FONT, fontSize: 44, fontWeight: 800, color: C.red, opacity: crack }}>{L.modern}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 2: thousands broke, a few survived ----------
const G = { cols: 18, rows: 13, w: 30, h: 48, gap: 8, top: 330 };
const GW = G.cols * G.w + (G.cols - 1) * G.gap;
const SURVIVORS = new Set([40, 113, 158, 221]);
const Reveal: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const many = at("reveal", "Հազարավոր");
  const broke = at("reveal", "փչացել");
  const seen = at("reveal", "Տեսնում");
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Img src={img("zil_factory_1966.jpg")} style={{ height: 1920, width: "auto", position: "absolute", top: 0, left: 0, translate: `${interpolate(t, [0, dur], [-260, -980])}px 0px` }} />
      <CaptionScrim />
      <Shade opacity={0.88 * ramp(t, many - 0.2, 0.5)} />
      <Pill text={L.factory} top={300} opacity={ramp(t, 0.2, 0.4) * (1 - ramp(t, many - 0.3, 0.3))} />
      <div style={{ position: "absolute", right: 170, top: G.top - 52, fontFamily: FONT, fontSize: 26, fontWeight: 600, color: C.dim, opacity: ramp(t, many + 0.8, 0.4) }}>{L.illustration}</div>
      {Array.from({ length: G.cols * G.rows }, (_, i) => {
        const r = Math.floor(i / G.cols), c = i % G.cols;
        const survivor = SURVIVORS.has(i);
        const appear = ramp(t, many + 0.05 + random(`in-${i}`) * 0.7, 0.25);
        const fall = survivor ? 0 : ramp(t, broke + random(`fall-${i}`) * 1.1, 0.7, Easing.in(Easing.quad));
        const glow = survivor ? ramp(t, seen, 0.4) : 0;
        return (
          <Fridge key={i} w={G.w} h={G.h} color={survivor && glow > 0 ? C.orange : fall > 0.05 ? C.red : C.ink}
            style={{
              position: "absolute", left: (1080 - GW) / 2 + c * (G.w + G.gap), top: G.top + r * (G.h + G.gap),
              opacity: appear * (1 - fall), translate: `0px ${fall * 120}px`, rotate: `${fall * (random(`rot-${i}`) - 0.5) * 70}deg`,
              scale: String(appear * (1 + 0.9 * glow)), boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${C.orange}` : undefined, zIndex: survivor ? 2 : 1,
            }} />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- beat 3: the name ----------
const Name: React.FC = () => {
  const t = useT();
  const s = pop(t, 0);
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ marginTop: -260, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontSize: 108, fontWeight: 900, color: C.ink, scale: String(0.6 + 0.4 * s), opacity: Math.min(1, s) }}>{L.title}</div>
        <div style={{ height: 10, width: 560 * ramp(t, 0.3, 0.6), background: C.orange, margin: "18px auto", borderRadius: 5 }} />
        <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 500, color: C.dim, opacity: ramp(t, 0.5, 0.5) }}>{L.titleEn}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- beats 4-5: Wald and the bombers ----------
const PLANE_W = 1000;
const PLANE_H = PLANE_W / BOMBER.bomber_aspect;
const Bomber: React.FC<{ dotScale: (i: number) => number; dotOpacity?: number; children?: React.ReactNode }> = ({ dotScale, dotOpacity = 1, children }) => (
  <div style={{ position: "relative", width: PLANE_W, height: PLANE_H }}>
    <Img src={img("bomber_plane.svg")} style={{ width: PLANE_W, height: PLANE_H, position: "absolute", left: 0, top: 0 }} />
    {BOMBER.dots.map((d, i) => {
      const s = dotScale(i), size = d.r * PLANE_W * 2;
      return <div key={i} style={{ position: "absolute", left: d.x * PLANE_W - size / 2, top: d.y * PLANE_H - size / 2, width: size, height: size, borderRadius: "50%", background: "#C00000", scale: String(s), opacity: s > 0 ? dotOpacity : 0 }} />;
    })}
    {children}
  </div>
);
const BomberCard: React.FC<{ dotScale: (i: number) => number; dotOpacity?: number; opacity?: number; children?: React.ReactNode }> = ({ dotScale, dotOpacity, opacity = 1, children }) => (
  <div style={{ position: "absolute", left: 20, top: 330, width: 1040, padding: 20, boxSizing: "border-box", background: CARD, borderRadius: 32, opacity, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
    <Bomber dotScale={dotScale} dotOpacity={dotOpacity}>{children}</Bomber>
    <div style={{ position: "absolute", left: 100, top: 16, fontFamily: FONT, fontSize: 28, color: "#6B6B70" }}>{L.illustration}</div>
  </div>
);
const dotOrder = (i: number) => (i * 73) % 195;

const Wald: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const span = dur * 0.65;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Backdrop2 />
      <BomberCard opacity={ramp(t, 0, 0.4)} dotScale={(i) => ramp(t, 0.6 + (dotOrder(i) / 195) * span, 0.18, Easing.out(Easing.back(2)))} />
    </AbsoluteFill>
  );
};

const ZONES = [[0.393, 0.18], [0.598, 0.18], [0.495, 0.27], [0.497, 0.7]];
const WaldAnswer: React.FC = () => {
  const t = useT();
  const tz = at("wald_answer", "Զրահը");
  const tn = at("wald_answer", "Այնտեղ");
  const portrait = 1 - ramp(t, tz - 0.3, 0.3);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Backdrop2 />
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", opacity: ramp(t, 0, 0.4) * portrait, scale: String(0.9 + 0.1 * ramp(t, 0, 0.5)) }}>
        <Img src={img("wald.jpg")} style={{ width: 400, height: 400, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 20%", border: `6px solid ${C.ink}` }} />
        <div style={{ fontFamily: FONT, fontSize: 66, fontWeight: 800, color: C.ink, marginTop: 26 }}>{L.wald}</div>
        <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 500, color: C.dim, marginTop: 6 }}>{L.waldYears}</div>
      </div>
      <BomberCard opacity={ramp(t, tz - 0.2, 0.4)} dotScale={() => 1} dotOpacity={1 - 0.6 * ramp(t, tn, 0.5)}>
        {ZONES.map(([x, y], k) => {
          const a = ramp(t, tz + 0.2 + k * 0.15, 0.35, Easing.out(Easing.back(2)));
          const pulse = 1 + 0.07 * Math.sin((t - tz) * 7);
          const size = 150;
          return <div key={k} style={{ position: "absolute", left: x * PLANE_W - size / 2, top: y * PLANE_H - size / 2, width: size, height: size, borderRadius: "50%", border: `9px solid ${C.orange}`, background: `rgba(242,168,0,${0.28 * ramp(t, tn, 0.5)})`, boxSizing: "border-box", scale: String(a * pulse), opacity: a }} />;
        })}
      </BomberCard>
    </AbsoluteFill>
  );
};

// ---------- beat 6: old songs through the time sieve, then the 90-year-old smoker ----------
const REC = { size: 70, step: 82, cols: 4, rows: 5, top: 400 };
const COLS_X = [330, 750]; // column centres: 1980 (sieved) and today (everything)
const GOLD_THEN = new Set([2, 9, 15]);
const GOLD_NOW = new Set([1, 6, 10, 13, 18]);
const SIEVE_Y = REC.top + REC.rows * REC.step + 14;
const More: React.FC = () => {
  const t = useT();
  const tBad = at("more", "Վատ");
  const tGood = at("more", "լավերն");
  const tG = at("more", "Իսկ");
  const tD = at("more", "որովհետև");
  const songs = 1 - ramp(t, tG - 0.3, 0.3);
  const ninety = ramp(t, tG, 0.4) * (1 - ramp(t, tD - 0.2, 0.3));
  const crowd = ramp(t, tD, 0.4);
  const shake = t > tBad - 0.1 && t < tBad + 0.9 ? Math.sin((t - tBad) * 40) * 9 * (1 - ramp(t, tBad + 0.4, 0.5)) : 0;
  const glow = ramp(t, tGood, 0.4);
  const gw = REC.cols * REC.step - (REC.step - REC.size);
  const P = { s: 74, dx: 100, dy: 134, top: 320 };
  const PX = (1080 - (7 * P.dx + P.s)) / 2;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Backdrop2 />
      <div style={{ opacity: songs }}>
        {COLS_X.map((cx, col) => {
          const sieved = col === 0;
          return (
            <div key={col}>
              <div style={{ position: "absolute", left: cx - 200, width: 400, top: 300, textAlign: "center", fontFamily: FONT, fontSize: 60, fontWeight: 900, color: sieved ? C.orange : C.ink, opacity: ramp(t, col * 0.3, 0.4) }}>{sieved ? L.then : L.now}</div>
              {Array.from({ length: REC.cols * REC.rows }, (_, i) => {
                const gold = sieved ? GOLD_THEN.has(i) : GOLD_NOW.has(i);
                const drop = sieved && !gold ? ramp(t, tBad + 0.35 + random(`drop-${i}`) * 0.9, 0.8, Easing.in(Easing.quad)) : 0;
                const lit = gold && sieved ? glow : 0;
                return (
                  <Record key={i} size={REC.size} gold={gold} style={{
                    position: "absolute", left: cx - gw / 2 + (i % REC.cols) * REC.step + (sieved ? shake : 0), top: REC.top + Math.floor(i / REC.cols) * REC.step,
                    opacity: ramp(t, 0.1 + col * 0.3 + i * 0.02, 0.3) * (1 - drop), translate: `0px ${drop * 420}px`,
                    scale: String(1 + 0.18 * lit), boxShadow: lit > 0 ? `0 0 ${30 * lit}px ${C.orange}` : undefined,
                  }} />
                );
              })}
            </div>
          );
        })}
        {/* the sieve under the 1980 pile: the bad songs fall through it and are gone */}
        <div style={{ position: "absolute", left: COLS_X[0] - gw / 2 - 20 + shake, width: gw + 40, top: SIEVE_Y, height: 26, borderRadius: 13, border: `3px solid ${C.dim}`, boxSizing: "border-box",
          background: "repeating-linear-gradient(90deg, rgba(138,143,153,0.55) 0 3px, transparent 3px 16px), repeating-linear-gradient(0deg, rgba(138,143,153,0.55) 0 3px, transparent 3px 9px)", opacity: ramp(t, 0.6, 0.4) }} />
        <div style={{ position: "absolute", left: COLS_X[0] - 200, width: 400, top: SIEVE_Y + 34, textAlign: "center", fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.dim, opacity: ramp(t, 0.8, 0.4) }}>{L.sieve}</div>
        <div style={{ position: "absolute", left: COLS_X[1] - 200, width: 400, top: SIEVE_Y + 34, textAlign: "center", fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.dim, opacity: ramp(t, tGood, 0.4) }}>{L.both}</div>
      </div>
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", opacity: ninety }}>
        <div style={{ fontFamily: FONT, fontSize: 340, fontWeight: 900, color: C.orange, lineHeight: 1 }}>{L.years}</div>
        <div style={{ fontFamily: FONT, fontSize: 64, fontWeight: 700, color: C.ink }}>{L.yearsWord}</div>
        <div style={{ margin: "60px auto 0", width: 320, height: 36, display: "flex", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ flex: "0 0 70px", background: "#C98A3D" }} />
          <div style={{ flex: 1, background: "#F4F1EA" }} />
          <div style={{ flex: "0 0 26px", background: C.red }} />
        </div>
      </div>
      <div style={{ opacity: crowd }}>
        {Array.from({ length: 48 }, (_, i) => {
          const grandpa = i === 19;
          const fade = grandpa ? 0 : ramp(t, tD + 0.6 + (i % 8) * 0.05, 0.8);
          return <Person key={i} s={P.s} color={grandpa ? C.orange : C.dim} style={{ position: "absolute", left: PX + (i % 8) * P.dx, top: P.top + Math.floor(i / 8) * P.dy, opacity: grandpa ? 1 : 0.7 - 0.55 * fade, scale: String(grandpa ? 1.25 : 1) }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 7: the dropouts ----------
const Dropouts: React.FC = () => {
  const t = useT();
  const tB = at("dropouts", "Բայց");
  const two = ramp(t, 0.1, 0.5, Easing.out(Easing.back(1.6)));
  const D = { s: 52, dx: 66, dy: 92, top: 760 };
  const DX = (1080 - (11 * D.dx + D.s)) / 2;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Backdrop2 />
      {[{ x: 330, name: L.jobs, src: "jobs.jpg", pos: "45% 25%" }, { x: 750, name: L.gates, src: "gates.jpg", pos: "55% 20%" }].map((p, k) => (
        <div key={k} style={{ position: "absolute", left: p.x - 170, top: 320, width: 340, textAlign: "center", scale: String(two) }}>
          <Img src={img(p.src)} style={{ width: 300, height: 300, borderRadius: "50%", objectFit: "cover", objectPosition: p.pos, border: `6px solid ${C.orange}`, boxShadow: "0 0 40px rgba(242,168,0,0.45)" }} />
          <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 800, color: C.ink, marginTop: 14 }}>{p.name}</div>
        </div>
      ))}
      {Array.from({ length: 48 }, (_, i) => { // 4 rows, above the captions
        const r = Math.floor(i / 12);
        const a = ramp(t, tB + 0.2 + r * 0.12 + (i % 12) * 0.015, 0.4);
        return <Person key={i} s={D.s} color={C.grey} style={{ position: "absolute", left: DX + (i % 12) * D.dx, top: D.top + r * D.dy, opacity: a * 0.9 }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- beat 8: the lesson, big karaoke text (captions off) ----------
const Lesson: React.FC<{ dur: number; hi?: string }> = ({ dur, hi = C.orange }) => {
  const t = useT();
  const b = S.beat("lesson");
  const abs = b.start + t;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* callback to the opening: faint failed fridges and one survivor, drifting slowly */}
      <div style={{ position: "absolute", inset: 0, translate: `0px ${interpolate(t, [0, dur], [40, -40])}px` }}>
        {Array.from({ length: 36 }, (_, i) => (
          <Fridge key={i} w={80} h={130} color={i === 2 ? C.orange : C.red} style={{ position: "absolute", left: 225 + (i % 6) * 110, top: 300 + Math.floor(i / 6) * 160, opacity: i === 2 ? 0.55 : 0.13 }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 140, width: 800, top: 470, textAlign: "center", fontFamily: FONT, fontSize: 72, fontWeight: 800, lineHeight: 1.25 }}>
        {b.words.map((w, i) => {
          const on = abs >= w.start, now = abs >= w.start && abs < w.end;
          return <span key={i} style={{ color: now ? hi : C.ink, opacity: on ? 1 : 0.5 }}>{w.w} </span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 9: back to the fridge photo; ends on the opening frame so the Short loops ----------
const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Img src={img("zil_yerevan_zoo.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", scale: String(interpolate(t, [0, dur], [1.08, 1])) }} />
      <CaptionScrim />
      <Shade opacity={interpolate(t, [0, dur * 0.8, dur], [0.5, 0.35, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<{ dur: number; hi?: string }>> = {
  hook: Hook, reveal: Reveal, name: Name, wald: Wald, wald_answer: WaldAnswer, more: More, dropouts: Dropouts, lesson: Lesson, outro: Outro,
};
const NO_CAPTIONS = new Set(["name", "lesson"]); // the title card and the karaoke lesson carry the words themselves
const PAGES = S.beats.filter((b) => !NO_CAPTIONS.has(b.key)).flatMap((b) => b.pages);

// The Facebook re-upload (Hayk, 2026-12-06, Q3 "light changes throughout"): the API-posted Reel got 0 impressions, so
// it is deleted and posted again by hand, slightly changed so it is not the identical file. Each scene drifts in 4%
// over its beat (the outro drifts out, so the last frame still matches the first and the Short loops), a light warm
// grade on the pictures, and blue instead of orange for the spoken word. Captions and the end card are not graded.
const FB = { zoom: 0.04, grade: "contrast(1.06) saturate(1.12) sepia(0.06)", hi: C.blue };
const Drift: React.FC<{ dur: number; out: boolean; children: React.ReactNode }> = ({ dur, out, children }) => {
  const s = interpolate(useT(), [0, dur], out ? [1 + FB.zoom, 1] : [1, 1 + FB.zoom], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ scale: String(s) }}>{children}</AbsoluteFill>;
};

export const Survivorship: React.FC<{ fb?: boolean }> = ({ fb = false }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ filter: fb ? FB.grade : undefined }}>
      {S.beats.map((b) => {
        const Comp = SCENES[b.key];
        if (!Comp) throw new Error(`no scene for beat ${b.key}`);
        const from = Math.round(b.start * SURV_FPS);
        const len = Math.round(S.slotEnd(b.key, TAIL_S) * SURV_FPS) - from;
        const scene = <Comp dur={len / SURV_FPS} hi={fb ? FB.hi : undefined} />;
        return (
          <Sequence key={b.key} name={b.key} from={from} durationInFrames={len}>
            {fb ? <Drift dur={len / SURV_FPS} out={b.key === "outro"}>{scene}</Drift> : scene}
          </Sequence>
        );
      })}
    </AbsoluteFill>
    <Sequence from={Math.round(EC.from * SURV_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
    <PortraitCaptions pages={PAGES} end={EC.captionsEnd} hi={fb ? FB.hi : undefined} />
    <Audio src={staticFile(`${DIR}/${S.audio}`)} />
  </AbsoluteFill>
);
export const SurvivorshipFb: React.FC = () => <Survivorship fb />;
