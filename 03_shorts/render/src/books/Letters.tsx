// Look "letters that act" (05_book_lover/STYLES.md): there are no drawings at all, only type. Every picture is set from letters, digits and marks of one typeface, printed in two
// inks like a poster from a letterpress shop. Words slam onto the sheet as they are said, then the same pieces of type leave their lines and become things:
// the 1 of the 21 is a nose, the 2 lies down as a mouth, the two Օ are eyes, the Armenian question mark ՞ is an eyebrow.
// Blue = the thing the sentence is about. Black = everything else.
import React, { useLayoutEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender } from "remotion";
import type { Cue } from "../series/sfx";
import { SAY, SERIF, Voice, clamp, mix, phraseAt, ramp, rnd, serifLoaded, spring, useT } from "./common";

const INK = "#15131A", BLUE = "#1D3DE0", PAPER = "#FF9DB0"; // the stock; every film gets its own colour of paper, the inks stay
type Box = { cx: number; cy: number; w: number; h: number };
const boxes = new Map<string, Box>();
// the ink box of a text at 1000 px, so that a letter is placed by its visible middle, not by its line
const inkOf = (s: string, wd = 100, wt = 900): Box => {
  const key = `${s}|${wd}|${wt}`; if (boxes.has(key)) return boxes.get(key)!;
  const d = document.createElement("span"); d.textContent = s; d.style.cssText = `position:absolute;white-space:pre;font:${wt} 1000px ${SERIF};font-stretch:${wd}%`; document.body.appendChild(d); const adv = d.getBoundingClientRect().width; d.remove();
  const c = document.createElement("canvas").getContext("2d")!; c.font = `${wt} 1000px ${SERIF}`; const m = c.measureText(s), k = adv / m.width;
  const b = { cx: ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * k, cy: (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2, w: (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) * k, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent };
  boxes.set(key, b); return b;
};
type G = { s: string; x: number; y: number; h: number; w?: number; rot?: number; c?: string; wd?: number; wt?: number; o?: number; flip?: boolean };
// one piece of type: its ink is `h` px high (and `w` px wide, if given), its middle at x, y
const Type: React.FC<G> = ({ s, x, y, h, w, rot = 0, c = INK, wd = 100, wt = 900, o = 1, flip }) => {
  const b = inkOf(s, wd, wt), sy = h / b.h, sx = (w ? w / b.w : sy) * (flip ? -1 : 1);
  return o <= 0.01 ? null : <text transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy}) translate(${-b.cx} ${-b.cy})`} style={{ font: `${wt} 1000px ${SERIF}`, fontStretch: `${wd}%`, whiteSpace: "pre" }} fill={c} opacity={o}>{s}</text>;
};
const slam = (t: number, at: number) => { const k = clamp((t - at + 0.07) / 0.09); return { on: k > 0, k: 1 + 0.5 * (1 - k) * (1 - k) }; };
const go = (a: G, b: G, k: number): G => ({ ...b, s: a.s, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - 120 * Math.sin(Math.PI * clamp(k)), h: mix(a.h, b.h, k), w: a.w || b.w ? mix(a.w ?? inkOf(a.s, a.wd).w * a.h / inkOf(a.s, a.wd).h, b.w ?? inkOf(b.s, b.wd).w * b.h / inkOf(b.s, b.wd).h, k) : undefined, rot: mix(a.rot ?? 0, b.rot ?? 0, k) });

type Face = { nose: string; eye: string; brow: string; mouth: string; mr: number; hair: string; ear: string };
const FACES: Face[] = [
  { nose: "Լ", eye: "Օ", brow: "՜", mouth: "ա", mr: 90, hair: "ՄՄՄՄ", ear: "(" },
  { nose: "Ն", eye: "օ", brow: "՞", mouth: "ս", mr: 0, hair: "ՈւՈւՈւ", ear: "(" },
  { nose: "Ռ", eye: "Օ", brow: "՛", mouth: "—", mr: 0, hair: "ՇՇՇ", ear: "(" },
  { nose: "4", eye: "օ", brow: "—", mouth: "Ս", mr: 0, hair: "աաաա", ear: "(" },
  { nose: "1", eye: "Օ", brow: "՞", mouth: "2", mr: 90, hair: "ՍՍՍՍ", ear: "(" },
  { nose: "Ձ", eye: "Օ", brow: "՜", mouth: "օ", mr: 0, hair: "ՃՃՃ", ear: "(" },
  { nose: "Ղ", eye: "օ", brow: "՞", mouth: "3", mr: 90, hair: "ԱԱԱ", ear: "(" },
  { nose: "7", eye: "Օ", brow: "—", mouth: "ւ", mr: 90, hair: "ֆֆֆֆ", ear: "(" },
  { nose: "Ի", eye: "օ", brow: "՛", mouth: "Ց", mr: 90, hair: "ԾԾԾ", ear: "(" },
];

const Poster: React.FC<{ t: number }> = ({ t }) => {
  const lines: [number, G][] = [
    [0.42, { s: "ՕՐ", x: 540, y: 1030, h: 230, w: 940 }],
    [0.68, { s: "ԴԻՄԱՑԻՐ", x: 540, y: 1322, h: 270, w: 940, wd: 70 }],
  ];
  const f21 = 1 + 0.10 * Math.exp(-t * 9) * Math.cos(t * 30);
  const habit = t >= SAY.habit - 0.05, nod = Math.sin(t * 7) * (ramp(t, 2.1, 0.3) - ramp(t, 3.6, 0.2));
  return (
    <>
      {habit ? Array.from({ length: 7 }, (_, i) => { // a habit is the same line printed again and again
        const at = SAY.habit + 0.02 + i * 0.085, s = slam(t, at); if (!s.on) return null;
        const y = 930 + i * 64 + 7 * Math.sin(t * 7 - i * 0.8) * ramp(t, 2.1, 0.3), fall = clamp((t - SAY.ask + 0.45 - i * 0.03) / 0.4);
        return <Type key={i} s="ՍՈՎՈՐՈՒԹՅՈՒՆ" x={540 + (i % 2 ? 1 : -1) * 1300 * fall * fall} y={y} h={50 * s.k} w={940 * s.k} wd={80} c={i === 6 ? BLUE : INK} />;
      }) : lines.map(([at, g], i) => { const s = slam(t, at); return s.on ? <Type key={i} {...g} h={g.h * s.k} w={g.w! * s.k} /> : null; })}
      {t < SAY.ask - 0.45 ? (<><Type s="2" x={296} y={520} h={660 * f21} w={462 * f21} c={BLUE} rot={-5 * nod} /><Type s="1" x={794} y={520} h={660 * f21} w={432 * f21} c={BLUE} rot={5 * nod} /></>) : null}
    </>
  );
};

const FaceBig: React.FC<{ t: number }> = ({ t }) => {
  const a = SAY.ask - 0.45; if (t < a) return null;
  const k = (d: number) => { const q = spring(t, a + d, 7.5, 0.72); return q; }, n = spring(t, SAY.nose - 0.05, 9, 0.38);
  const bl = (at: number) => clamp(1 - Math.abs(t - at) / 0.09), lid = 1 - 0.94 * Math.min(1, bl(5.2) + bl(6.9));
  const lx = t < 5.3 ? 0 : t < 5.85 ? -26 * ramp(t, 5.3, 0.12) : t < SAY.nose ? mix(-26, 26, ramp(t, 5.85, 0.14)) : mix(26, 0, ramp(t, SAY.nose, 0.1)), cr = 30 * ramp(t, SAY.nose + 0.25, 0.15), ly = 22 * ramp(t, SAY.nose + 0.25, 0.15);
  const br = 34 * (ramp(t, 4.5, 0.12) - ramp(t, 5.1, 0.2)) + 62 * n, ex = 250 + 62 * n;
  const nose = go({ s: "1", x: 794, y: 520, h: 660, w: 432 }, { s: "1", x: 548 + 34 * n, y: 745 + 30 * n, h: 430 + 250 * n, w: 262 + 160 * n }, k(0.05));
  const mouth = go({ s: "2", x: 296, y: 520, h: 660, w: 462 }, { s: "2", x: 540, y: 1100 + 118 * n, h: 360, w: 128, rot: 90 }, k(0));
  const rise = (d: number, from: number) => (1 - k(d)) * from;
  return (
    <>
      {[0, 1].map((i) => { const sg = i ? 1 : -1, y = 580; return (
        <React.Fragment key={i}>
          <Type s="Օ" x={540 + sg * ex} y={y + rise(0.1 + i * 0.06, -900)} h={212 * lid} w={220} />
          {lid > 0.3 ? <Type s="." x={540 + sg * ex + lx - sg * cr} y={y + ly + rise(0.1 + i * 0.06, -900)} h={78} w={78} c={INK} /> : null}
          <Type s="՞" x={540 + sg * ex} y={404 - br + rise(0.2 + i * 0.05, -900)} h={74} w={186} flip={!i} rot={sg * 6} />
          <Type s="(" x={540 + sg * (ex + 205 - 30 * n)} y={740 + rise(0.3, 1500)} h={270} w={78} flip={!!i} />
        </React.Fragment>
      ); })}
      {Array.from("ՍՍՍՍՍՍՍ").map((c, i) => <Type key={i} s={c} x={540 + (i - 3) * 126} y={214 + Math.abs(i - 3) ** 2 * 7 + rise(0.25 + i * 0.03, -700)} h={136} w={112} rot={(i - 3) * 7 + 180} />)}
      <Type {...mouth} c={INK} />
      <Type {...nose} c={BLUE} />
    </>
  );
};
const FaceSmall: React.FC<{ f: Face; i: number; t: number }> = ({ f, i, t }) => {
  const at = 7.84 + 0.05 * ((i * 4) % 9), s = slam(t, at), x = 196 + (i % 3) * 344, y = 372 + Math.floor(i / 3) * 384; if (!s.on) return null;
  const g = 1 + 0.16 * Math.sin((t - at) * 9 + i) * Math.exp(-(t - at) * 1.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s.k}) `}>
      {[-1, 1].map((sg) => <React.Fragment key={sg}><Type s={f.eye} x={sg * 74} y={-46} h={58} w={62} /><Type s="." x={sg * 64} y={-40} h={27} w={27} /><Type s={f.brow} x={sg * 76} y={-102} h={f.brow === "—" ? 12 : 30} w={66} flip={sg < 0} /><Type s={f.ear} x={sg * 138} y={6} h={88} w={26} flip={sg > 0} /></React.Fragment>)}
      <Type s={f.hair} x={0} y={-152} h={46} w={230} />
      <Type s={f.mouth} x={0} y={122} h={f.mouth === "—" ? 14 : f.mr ? 104 : 40} w={f.mouth === "—" ? 100 : f.mr ? 40 : 96} rot={f.mr} />
      <Type s={f.nose} x={0} y={18 + 6 * g} h={150 * g} w={96 * g} c={BLUE} />
    </g>
  );
};

const Cap: React.FC = () => {
  const t = useT(), p = phraseAt(t); if (!p || t < SAY.heard - 0.1) return null;
  const rows: (typeof p.words)[] = []; let len = 99; for (const w of p.words) { if (len + w.w.length > 19) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.w.length + 1; }
  return (<div style={{ position: "absolute", left: 0, width: 1080, top: 1362, textAlign: "center" }}>{rows.map((r, i) => (
    <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ display: "inline-block", background: INK, padding: "0 26px 8px", fontFamily: SERIF, fontWeight: 800, fontStretch: "84%", fontSize: 76, lineHeight: 1.2, whiteSpace: "nowrap" }}>
      {r.map((w, j) => <span key={j} style={{ marginLeft: j ? 21 : 0, color: t >= w.at - 0.03 ? "#FFFFFF" : "#77737F" }}>{w.w}</span>)}</span></div>))}</div>);
};

const CUES: Cue[] = [{ t: 0.02, name: "thud", gain: 0.35 }, { t: 0.4, name: "thud", gain: 0.25 }, { t: 0.66, name: "thud", gain: 0.25 }, ...Array.from({ length: 7 }, (_, i) => ({ t: SAY.habit + 0.02 + i * 0.085, name: "click" as const, gain: 0.16 })), { t: SAY.ask - 0.45, name: "swish", gain: 0.3 }, { t: SAY.nose - 0.03, name: "pop", gain: 0.4 }, ...[0, 1, 2, 3, 4].map((i) => ({ t: 7.82 + i * 0.1, name: "click" as const, gain: 0.2 }))];

export const Letters: React.FC = () => {
  const t = useT(), [ready, setReady] = useState(false), [wait] = useState(() => delayRender("letters"));
  useLayoutEffect(() => { serifLoaded.then(() => document.fonts.load("900 100px BookSerif", "21ա")).then(() => { setReady(true); continueRender(wait); }).catch((e) => cancelRender(e)); }, [wait]);
  const sheet = t >= 7.8, hit = [0, 0.42, 0.68].reduce((a, x) => a + (t >= x ? Math.exp(-(t - x) * 22) : 0), 0) + (sheet ? Math.exp(-(t - 7.8) * 14) : 0);
  const seed = Math.floor(t * 8), jx = (rnd(seed) - 0.5) * 2.5, jy = (rnd(seed + 9) - 0.5) * 2.5 + hit * 10;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: "absolute", willChange: "transform" }}><defs><filter id="grain" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.35 -0.12" /></filter></defs><rect width={1080} height={1920} filter="url(#grain)" opacity={0.55} /></svg>
      {ready ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            {/* worn wood type: specks where the ink did not take, edges that bled a little; a new impression eight times a second */}
            <filter id="press" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={seed % 5} result="big" />
              <feDisplacementMap in="SourceGraphic" in2="big" scale={5} xChannelSelector="R" yChannelSelector="G" result="ink" />
              <feTurbulence type="fractalNoise" baseFrequency="0.11 0.16" numOctaves={4} seed={3 + (seed % 5)} result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -13 9.7" result="holes" />
              <feComposite in="ink" in2="holes" operator="in" />
            </filter>
          </defs>
          <g filter="url(#press)" transform={`translate(${jx} ${jy})`} style={{ mixBlendMode: "multiply" }}>
            {sheet ? FACES.map((f, i) => <FaceSmall key={i} f={f} i={i} t={t} />) : <><Poster t={t} /><FaceBig t={t} /></>}
          </g>
        </svg>
      ) : null}
      <Cap /><Voice cues={CUES} />
    </AbsoluteFill>
  );
};
