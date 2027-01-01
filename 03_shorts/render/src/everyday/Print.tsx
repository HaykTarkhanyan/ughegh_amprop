// Style «Տպագիր» (two inks): a popular-science magazine of the seventies. Two inks on cheap paper, printed one over the other and never quite in register; grey is made of dots; everybody is built of a few plain shapes.
// The page itself takes part: when it gets heavy the whole sheet changes its ink. Twelve pictures a second. The walk comes from common.tsx; PX pixels to the metre.
import React, { useMemo } from "react";
import { AbsoluteFill, random } from "remotion";
import { H, M, Sound, W, clamp01, gait, lift, loadFont, mix, onN, seg, useCaption, useT, walkAt } from "./common";
import type { P } from "./common";

const FAT = loadFont("EsShirakP", "ShirakU-Bold.ttf");
const PAPER = "#F2E6CB", RED = "#E9512F", SEA = "#0F4A5B";
const PX = 600, GY = 1236, MX = 690;

// ---------------------------------------------------------------- dots
const sheet = (w: number, h: number, per: number, color: string, dens: (u: number, v: number) => number) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!; x.fillStyle = color;
  for (let j = -1; j * per * 0.5 < h + per; j++) for (let i = -1; i * per < w + per; i++) { const X = i * per + (j % 2 ? per / 2 : 0), Y = j * per * 0.5, d = clamp01(dens(X / w, Y / h)); if (d > 0.01) { x.beginPath(); x.arc(X, Y, per * 0.56 * Math.sqrt(d), 0, 7); x.fill(); } }
  return c.toDataURL();
};
const specks = (w: number, h: number, n: number, color: string, key: string) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!; x.fillStyle = color; for (let i = 0; i < n; i++) { const r = (k: string) => random(`${key}${k}${i}`); x.globalAlpha = 0.3 + 0.7 * r("a"); x.beginPath(); x.arc(r("x") * w, r("y") * h, 0.5 + 1.9 * r("r") ** 4 * 2, 0, 7); x.fill(); } return c.toDataURL(); };
type Dots = { down: string; up: string; side: string; fine: string; speck: string };
const useDots = (): Dots => useMemo(() => ({
  down: sheet(1080, 700, 15, "#000", (_, v) => 1 - v), up: sheet(1080, 900, 17, "#000", (_, v) => v * 0.9), side: sheet(400, 700, 11, "#000", (u) => 0.95 - u * 1.25), fine: sheet(1080, 1920, 10, "#000", () => 0.3), speck: specks(1080, 1920, 5200, "#FFF8E6", "s"),
}), []);
const Mask: React.FC<{ id: string; href: string; x: number; y: number; w: number; h: number }> = ({ id, href, x, y, w, h }) => <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h} style={{ maskType: "alpha" }}><image href={href} x={x} y={y} width={w} height={h} preserveAspectRatio="none" /></mask>;

// ---------------------------------------------------------------- the traveller
const limb = (a: P, b: P, c: P, r0: number, r1: number, r2: number) => {
  const n = (p: P, q: P): P => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }, u = n(a, b), v = n(b, c), m: P = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], at = (p: P, d: P, r: number) => `${(p[0] + d[0] * r).toFixed(1)},${(p[1] + d[1] * r).toFixed(1)}`;
  return `M${at(a, u, r0)}Q${at(b, m, r1 * 1.04)} ${at(c, v, r2)}L${at(c, v, -r2)}Q${at(b, m, -r1 * 1.04)} ${at(a, u, -r0)}Z`;
};
const figure = (t: number, up: number) => {
  const { ph, k } = walkAt(t), B = gait(ph, k, [-0.46, 0.905 + up / PX]), v = (p: P): P => [MX + p[0] * PX, GY - p[1] * PX];
  const hip = v(B.hip), sh = v(B.shoulder), nk = v(B.neck), hd = v(B.head), sw = 26 * Math.sin(4 * Math.PI * ph + 1), dx = nk[0] - hip[0], back = -98 - 10 * k, hem = hip[1] + 128;
  const coat = `M${nk[0] - 26},${nk[1] + 4}C${nk[0] - 92},${nk[1] + 24} ${hip[0] + back * 0.75 + dx * 0.4},${hip[1] - 150} ${hip[0] + back - sw},${hem}Q${hip[0]},${hem + 26} ${hip[0] + 112 - sw * 0.6},${hem - 8}C${hip[0] + 84 + dx * 0.3},${hip[1] - 110} ${nk[0] + 84},${nk[1] + 50} ${nk[0] + 24},${nk[1] + 4}Z`;
  const shoe = (i: number) => { const l = B.legs[i], A = v(l.ankle), T = v(l.toe), E = v(l.heel), up2: P = [(A[0] - (T[0] + E[0]) / 2), (A[1] - (T[1] + E[1]) / 2)]; return `M${E[0] - 6},${E[1]}L${T[0] + 10},${T[1]}Q${T[0] + 16},${T[1] - 26} ${T[0] - 26},${T[1] - 30}L${A[0] + 32 + up2[0] * 0.1},${A[1] - 18}L${A[0] - 32},${A[1] - 18}Z`; };
  return { ph, k, lean: (B.lean * 180) / Math.PI, hip, sh, nk, hd, hem, coat, shoes: [shoe(0), shoe(1)], legs: B.legs.map((l) => limb(hip, v(l.knee), v(l.ankle), 62, 50, 35)), arm: limb(sh, v(B.arms[0].elbow), v(B.arms[0].hand), 47, 40, 27), far: limb(sh, v(B.arms[1].elbow), v(B.arms[1].hand), 42, 36, 25), hand: v(B.arms[0].hand), farHand: v(B.arms[1].hand) };
};
type Fig = ReturnType<typeof figure>;
/** the head in profile, drawn round (0, 0) */
const FACE = "M-50,-38C-50,-92 46,-98 52,-40L54,-20L78,8L55,14C58,34 50,62 20,62L8,60L8,100L-34,100L-32,44C-46,28 -50,-4 -50,-38Z";
const HAT = "M-92,-30C-60,-44 70,-52 104,-34C108,-24 96,-18 80,-20C30,-26 -30,-24 -80,-12C-98,-10 -104,-24 -92,-30ZM-58,-40C-62,-96 -40,-128 -4,-124C14,-122 24,-132 42,-122C62,-110 64,-70 62,-46C20,-52 -24,-48 -58,-40Z";
const Case: React.FC<{ x: number; y: number; ink: string; part: "sea" | "red" | "paper"; roll: number }> = ({ x, y, ink, part, roll }) => (
  <g transform={`translate(${x},${y})`}>
    {part === "sea" ? <><path d="M-168,-52H168Q190,-52 190,-76V-396Q190,-420 166,-420H-166Q-190,-420 -190,-396V-76Q-190,-52 -168,-52Z" fill={ink} /><path d="M84,-416L150,-540M128,-416L176,-522" stroke={ink} strokeWidth={13} strokeLinecap="round" />{[-130, 130].map((a) => <circle key={a} cx={a} cy={-32} r={32} fill={ink} />)}</> : null}
    {part === "paper" ? <>{[-118, 118].map((a) => <rect key={a} x={a - 15} y={-420} width={30} height={368} fill={ink} />)}<circle cx={0} cy={-236} r={76} fill={ink} />{[-130, 130].map((a) => <g key={a} transform={`translate(${a},-32) rotate(${roll})`}><circle r={18} fill={ink} /><path d="M-18,0H18M0,-18V18" stroke={SEA} strokeWidth={7} /></g>)}</> : null}
    {part === "red" ? <><path d="M-62,-212L-30,-262L-18,-248L8,-290L66,-206A76,76 0 0 1 -62,-212Z" fill={ink} /></> : null}
  </g>
);

/** far away: travellers as a pattern */
const Crowd: React.FC<{ t: number; dist: number; ink: string }> = ({ t, dist, ink }) => <>{Array.from({ length: 9 }, (_, i) => {
  const x = ((((i * 190 - dist * 150 + 60 * random(`c${i}`)) % 1710) + 1710) % 1710) - 220, a = 20 * Math.sin(t * 6 + i * 1.7), s = 0.9 + 0.25 * random(`d${i}`);
  return <g key={i} transform={`translate(${x},${GY - 2}) scale(${s})`} fill={ink}><path d={`M-4,-96L${-4 + a},0L${10 + a},0L8,-90ZM-4,-96L${-4 - a},0L${10 - a},0L8,-90Z`} /><path d="M-10,-196C-22,-180 -26,-120 -28,-84H30C26,-130 22,-184 10,-196Z" /><circle cx={2} cy={-212} r={17} />{i % 3 ? <rect x={-78} y={-62} width={44} height={56} rx={5} /> : <rect x={-46} y={-180} width={26} height={62} rx={10} />}</g>;
})}</>;

export const Print: React.FC = () => {
  const real = useT(), t = onN(real, 12), D = useDots(), cap = useCaption(real), { dist, k } = walkAt(t), l = lift(t), f: Fig = figure(t, 46 * l);
  const near = (t >= M.cm - 0.45 && t < M.heavy - 0.1) || t >= M.ask - 0.1, hard = t >= M.up + 0.15 && t < M.down + 0.15; // the sheet that is printed with the other ink
  const bg = hard ? RED : PAPER, main = hard ? PAPER : RED, n = Math.round(t * 12), off: P = [5 + (random(`ox${n >> 1}`) - 0.5) * 2, -4 + (random(`oy${n >> 1}`) - 0.5) * 2], cx = f.hand[0] - 158, cy = GY - 46 * l, roll = (dist * PX) / 32 * 57.3;
  const ask = t >= M.ask - 0.1, open = ask ? (t < M.ask + 0.5 ? 1 : 0.5 + 0.5 * Math.cos(2 * Math.PI * clamp01((t - M.ask - 0.5) / 0.9))) : seg(t, M.cm - 0.3, M.cm + 0.1), gap = 250 * open, by = 1180;
  const over = { mixBlendMode: "multiply" as const };
  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs><Mask id="mDown" href={D.down} x={0} y={GY - 1000} w={W} h={1000} /><Mask id="mUp" href={D.up} x={0} y={120} w={W} h={GY - 120} /><Mask id="mSide" href={D.side} x={f.hip[0] - 150} y={f.nk[1]} w={270} h={f.hem - f.nk[1] + 40} /><Mask id="mFine" href={D.fine} x={0} y={0} w={W} h={H} /><Mask id="mBig" href={D.side} x={128} y={by - 790} w={800} h={800} /></defs>
        {!near ? (
          <>
            {/* the first ink: the hall, its windows, a plane that climbs, the other travellers */}
            <g mask="url(#mUp)"><rect x={0} y={120} width={W} height={GY - 120} fill={hard ? SEA : main} opacity={hard ? 0.9 : 0.75} /></g>
            {[0, 1, 2, 3].map((i) => { const x = ((((i * 420 - dist * 70) % 1680) + 1680) % 1680) - 300; return <path key={i} d={`M${x},${GY - 190}V470A150,150 0 0 1 ${x + 300},470V${GY - 190}Z`} fill={bg} stroke={SEA} strokeWidth={12} />; })}
            <g transform={`translate(${120 + t * 34},${262 - t * 9}) rotate(-13) scale(1.15)`}><path d="M-150,6C-120,-12 90,-14 132,-4C150,2 150,10 132,14C90,22 -110,20 -150,6ZM6,10L-58,84H-30L62,12ZM-136,2L-168,-46H-144L-104,0Z" fill={SEA} /></g>
            <g mask="url(#mFine)"><Crowd t={t} dist={dist} ink={SEA} /></g>
            <rect x={0} y={GY} width={W} height={H - GY} fill={SEA} />
            {Array.from({ length: 13 }, (_, i) => { const q = ((((i * 150 - dist * PX) % 1950) + 1950) % 1950) - 420; return <path key={i} d={`M${q + 60},${GY}L${540 + (q - 540) * 3.4},${H}`} stroke={bg} strokeWidth={5} opacity={0.55} />; })}
            {[0.08, 0.26, 0.58].map((u) => <path key={u} d={`M0,${GY + u * 684}H${W}`} stroke={bg} strokeWidth={4 + u * 4} opacity={0.4} />)}
            {/* the floor holds or it does not: the shadow between the wheels and the floor */}
            <ellipse cx={cx} cy={GY + 6} rx={mix(214, 170, l)} ry={11} fill="#06262F" opacity={0.75} />

            {/* the second ink: the coat; then the sea ink over it */}
            <path d={f.legs[1]} fill={SEA} /><path d={f.shoes[1]} fill={SEA} /><path d={f.far} fill={hard ? "#CDB98F" : "#B93A20"} stroke={SEA} strokeWidth={7} /><circle cx={f.farHand[0]} cy={f.farHand[1]} r={25} fill={PAPER} stroke={SEA} strokeWidth={9} />
            <path d={f.legs[0]} fill={SEA} stroke={bg} strokeWidth={7} /><path d={f.shoes[0]} fill={SEA} stroke={bg} strokeWidth={6} />
            <path d={f.coat} fill={PAPER} /><path d={f.coat} fill={main} transform={`translate(${off[0]},${off[1]})`} style={over} /><g mask="url(#mSide)"><path d={f.coat} fill={SEA} /></g>
            {[0.3, 0.52, 0.74].map((u) => <circle key={u} cx={mix(f.nk[0], f.hip[0], u) + 62 - u * 6} cy={mix(f.nk[1], f.hip[1], u) + 30} r={10} fill={SEA} />)}
            <g transform={`translate(${f.hd[0]},${f.hd[1] + 12 * f.k}) rotate(${f.lean * 0.5 + 9 * f.k}) scale(1.06)`}><path d={FACE} fill={PAPER} stroke={SEA} strokeWidth={8} strokeLinejoin="round" /><path d="M-50,-38C-52,-8 -44,18 -30,24C-26,-4 -14,-22 -6,-38Z" fill={SEA} /><circle cx={30} cy={-4} r={6.5} fill={SEA} /><path d={f.k > 0.4 ? "M30,38Q40,28 52,36" : "M26,32Q40,46 54,32"} stroke={SEA} strokeWidth={7} fill="none" strokeLinecap="round" /><path d={HAT} fill={SEA} /><path d="M-60,-46C-20,-56 24,-58 63,-52L64,-66C24,-72 -24,-68 -60,-58Z" fill={main} /></g>

            <g transform={`rotate(${1.5 * l * Math.sin(t * 8)} ${f.hand[0]} ${f.hand[1]})`}><Case x={cx} y={cy} ink={PAPER} part="sea" roll={roll} /><Case x={cx} y={cy} ink={SEA} part="sea" roll={roll} /><Case x={cx} y={cy} ink={PAPER} part="paper" roll={roll} /><g transform={`translate(${off[0]},${off[1]})`}><Case x={cx} y={cy} ink={RED} part="red" roll={roll} /></g></g>
            <path d={f.arm} fill={PAPER} /><path d={f.arm} fill={main} transform={`translate(${off[0]},${off[1]})`} style={over} /><path d={f.arm} fill="none" stroke={SEA} strokeWidth={8} /><circle cx={f.hand[0]} cy={f.hand[1]} r={29} fill={PAPER} stroke={SEA} strokeWidth={9} />
            {/* drops of sweat are commas of the other ink */}
            {hard ? [0, 1, 2].map((i) => { const a = (((t * 1.7 + i / 3) % 1) + 1) % 1; return <path key={i} d="M0,0C16,18 18,34 0,40C-18,34 -16,18 0,0Z" fill={PAPER} stroke={SEA} strokeWidth={7} transform={`translate(${f.hd[0] - 74 - 120 * a - 12 * i},${f.hd[1] - 60 - 70 * Math.sin(a * 2.6) + 40 * i}) rotate(${60 - 90 * a}) scale(${1.1 - 0.5 * a})`} opacity={k > 0.3 && a < 0.92 ? 1 : 0} />; }) : null}
          </>
        ) : (
          <>
            {/* the centimetre: a wheel as large as the page, the floor, and the strip between them */}
            <rect x={0} y={by} width={W} height={H - by} fill={SEA} />
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${((((i * 260 - dist * 1500) % 2340) + 2340) % 2340) - 600},${by}l-300,900`} stroke={bg} strokeWidth={9} opacity={0.5} />)}
            <rect x={0} y={by - gap} width={W} height={gap} fill={hard ? PAPER : RED} />
            <g transform={`translate(0,${-gap})`}>
              <path d={`M-20,-20H${W - 90}Q${W - 20},-20 ${W - 20},50V360Q${W - 20},430 ${W - 90},430H-20Z`} fill={SEA} /><rect x={690} y={-20} width={96} height={450} fill={PAPER} />
              <circle cx={520} cy={by - 405} r={405} fill={bg} /><circle cx={520} cy={by - 392} r={392} fill={SEA} /><circle cx={520} cy={by - 392} r={268} fill={PAPER} /><g transform={`translate(${off[0] * 1.6},${off[1] * 1.6})`} style={over}><circle cx={520} cy={by - 392} r={268} fill={hard ? RED : RED} opacity={0.96} /></g>
              <g transform={`translate(520,${by - 392}) rotate(${roll * 0.07})`}>{[0, 60, 120].map((a) => <rect key={a} x={-268} y={-26} width={536} height={52} fill={SEA} transform={`rotate(${a})`} />)}<circle r={86} fill={PAPER} stroke={SEA} strokeWidth={26} /></g>
              <g mask="url(#mBig)"><circle cx={520} cy={by - 392} r={392} fill={SEA} opacity={0.55} /></g>
            </g>
            <g opacity={open > 0.93 ? 1 : 0}><path d={`M960,${by - gap + 14}V${by - 14}`} stroke={SEA} strokeWidth={16} /><path d={`M960,${by - gap + 2}l-34,52h68zM960,${by - 2}l-34,-52h68z`} fill={SEA} />
              <text x={110} y={by - gap / 2 + 62} fontFamily={FAT} fontSize={196} fill={SEA}>1 ՍՄ</text></g>
          </>
        )}
      </svg>
      <img src={D.speck} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.5, transform: `translate(${(n % 3) * 7 - 7}px,${(n % 2) * 9}px) scale(1.03)` }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 190px rgba(110,70,20,0.20)" }} />
      {cap ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 1404, textAlign: "center", fontFamily: FAT, fontSize: 69, lineHeight: 1.4, color: PAPER }}>
          {cap.p.words.map((w, i) => <span key={i} style={{ display: "inline-block", margin: "0 4px", color: i === cap.cur ? (hard ? SEA : PAPER) : PAPER, background: i === cap.cur ? (hard ? PAPER : RED) : "transparent", padding: "0 14px 6px", opacity: i <= cap.cur ? 1 : 0 }}>{w.w}</span>)}
        </div>
      ) : null}
      <Sound />
    </AbsoluteFill>
  );
};
