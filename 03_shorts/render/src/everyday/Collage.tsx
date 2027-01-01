// Style «Կտրոն» (paper cuttings): real photographs, cut out and moved by hand, ten pictures a second. The man is E.-J. Marey's of 1883, whose joints are sewn on his suit in white (the first motion capture), with the head of a skater of 1910.
// People are black and white, the thing the film is about is the only one in colour. Words are things too: they fall on the suitcase and weigh something.
// Cut by 04_everyday_science/styles/make_cutouts.py. The walk comes from common.tsx; PX pixels to the metre.
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { H, M, PHRASES, Sound, W, clamp01, gait, lift, loadFont, mix, onN, seg, strain, useCaption, useT, walkAt } from "./common";
import type { P } from "./common";
import CUT from "./cut.json";

const TYPE = loadFont("EsType", "TT2020B-hy.ttf"), FAT = loadFont("EsShirak", "ShirakU-Bold.ttf"), COND = loadFont("EsYerevan2", "BraindYerevan.otf"), HACK = loadFont("EsHack2", "Hack-Bold.ttf");
const PINK = "#F29DB2", INK = "#17151A", RED = "#E0301E", LEMON = "#7FD3C2", MINT = "#FFB25E", MILK = "#F7F3E8";
const PX = 560, GY = 1268, MX = 640; // the ground line and where the person walks
type Cut = { w: number; h: number } & Record<string, number | number[]>;
const C = CUT as unknown as Record<string, Cut>;
const src = (n: string) => staticFile(`everyday_science/cut/${n}.png`);
const SHADOW = "drop-shadow(7px 10px 0 rgba(60,16,30,0.30))";
const pt = (n: string, k: string) => C[n][k] as number[];

/** a piece pinned by `pin` at (x, y), turned by `rot` degrees, `s` times its size */
const Piece: React.FC<{ n: string; pin: string; x: number; y: number; rot?: number; s?: number; sx?: number; sy?: number; z?: number; shadow?: boolean; base?: number }> = ({ n, pin, x, y, rot = 0, s = 1, sx = 1, sy = 1, z = 0, shadow = true, base = 0 }) => {
  const p = pt(n, pin);
  return <Img src={src(n)} style={{ position: "absolute", left: x - p[0], top: y - p[1], width: C[n].w, height: C[n].h, maxWidth: "none", transformOrigin: `${p[0]}px ${p[1]}px`, transform: `rotate(${rot}deg) scale(${s * sx},${s * sy}) rotate(${base}deg)`, zIndex: z, filter: shadow ? SHADOW : undefined }} />;
};
/** a limb: the piece's own joints a and b are laid on the two points */
const Limb: React.FC<{ n: string; from: P; to: P; z: number; s?: number }> = ({ n, from, to, z, s = 1 }) => {
  const a = pt(n, "a"), b = pt(n, "b"), L = Math.hypot(b[0] - a[0], b[1] - a[1]), D = Math.hypot(to[0] - from[0], to[1] - from[1]), own = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const k = (PX / 756) * s; // the photograph has 756 px to the metre
  return <Img src={src(n)} style={{ position: "absolute", left: from[0] - a[0], top: from[1] - a[1], width: C[n].w, height: C[n].h, maxWidth: "none", transformOrigin: `${a[0]}px ${a[1]}px`, transform: `rotate(${ang}deg) scale(${D / L},${k}) rotate(${-own}deg)`, zIndex: z, filter: SHADOW }} />;
};
/** one cut-out letter of a word */
const Letters: React.FC<{ w: string; x: number; y: number; size: number; k: (i: number) => { dx: number; dy: number; r: number; o: number }; z: number; key0: string }> = ({ w, x, y, size, k, z, key0 }) => {
  const fonts = [FAT, TYPE, COND, HACK], bg = [LEMON, MILK, INK, RED, MINT], ch = [...w]; let at = 0;
  return <>{ch.map((c, i) => {
    const r = (s: string) => random(`${key0}${s}${i}`), f = fonts[Math.floor(r("f") * 4)], b = bg[(i * 2 + Math.floor(r("b") * 2)) % 5], wd = size * (0.78 + 0.16 * r("w")), q = k(i), X = x + at; at += wd + 5;
    const edge = `polygon(${[[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, d], n) => `${(a * 100 + (a ? -1 : 1) * 7 * r(`e${n}`)).toFixed(1)}% ${(d * 100 + (d ? -1 : 1) * 7 * r(`g${n}`)).toFixed(1)}%`).join(",")})`;
    return q.o <= 0 ? null : <div key={i} style={{ position: "absolute", left: X + q.dx, top: y + q.dy, width: wd, height: size * 1.12, zIndex: z, opacity: q.o, filter: SHADOW, transform: `rotate(${(r("r") - 0.5) * 12 + q.r}deg)` }}><div style={{ position: "absolute", inset: 0, background: b, clipPath: edge, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: f, fontSize: size * (f === TYPE ? 1.02 : 0.9), lineHeight: 1, color: b === INK || b === RED ? MILK : INK }}>{c}</div></div>;
  })}</>;
};

const Man: React.FC<{ t: number; caseUp: number; part: "body" | "arm" }> = ({ t, caseUp, part }) => {
  const { ph, k } = walkAt(t), B = gait(ph, k, [-0.47, 0.80 + caseUp / PX], 0), j = (s: string, a: number) => (random(`${s}${Math.round(t * 10)}`) - 0.5) * a * (1 + 2.4 * k);
  const v = (p: P): P => [MX + p[0] * PX, GY - p[1] * PX], hip = v(B.hip), sh = v([B.shoulder[0] - 0.02, B.shoulder[1] - 0.03]), nk = v(B.neck), lean = (B.lean * 180) / Math.PI, s = PX / 756;
  if (part === "arm") return <><Limb n="upper" from={sh} to={v(B.arms[0].elbow)} z={41} /><Limb n="fore" from={v(B.arms[0].elbow)} to={v(B.arms[0].hand)} z={40} /></>; // over the handle: the hand holds it
  return (
    <>
      {[1, 0].map((i) => { const l = B.legs[i], A = v([l.ankle[0], l.ankle[1] + 0.02]), pitch = (-Math.atan2(l.toe[1] - l.ankle[1] + 0.06, l.toe[0] - l.ankle[0]) * 180) / Math.PI, z = i ? 10 : 20, n = i ? "2" : "1"; return <React.Fragment key={i}><Piece n="foot" pin="a" x={A[0]} y={A[1]} rot={pitch * 0.9} s={s * 1.12} z={z} /><Limb n={`shin${n}`} from={v(l.knee)} to={A} z={z + 1} s={1.05} /><Limb n={`thigh${n}`} from={hip} to={v(l.knee)} z={z + 2} s={1.08} /></React.Fragment>; })}
      <Limb n="upper" from={sh} to={v(B.arms[1].elbow)} z={8} s={0.95} /><Limb n="fore" from={v(B.arms[1].elbow)} to={v(B.arms[1].hand)} z={7} s={0.95} />
      <Piece n="trunk" pin="hip" x={hip[0]} y={hip[1]} rot={lean + j("t", 0.8)} s={s * 1.08} z={30} />
      <Piece n="head" pin="neck" x={nk[0] + 6 + 14 * k} y={nk[1] + 18 + 16 * k} rot={lean * 0.4 + 9 * k + j("h", 3)} s={0.60} z={34} />
    </>
  );
};

/** drawn with a wax pencil: the same line never lies twice in the same place */
const Wax: React.FC<{ d: string; k: number; w?: number; c?: string; seed: number }> = ({ d, k, w = 15, c = RED, seed }) => k <= 0 ? null : <g transform={`translate(${(random(`wx${seed}`) - 0.5) * 5},${(random(`wy${seed}`) - 0.5) * 5})`}><path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(k)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ mixBlendMode: "multiply" }} /></g>;

export const Collage: React.FC = () => {
  const real = useT(), t = onN(real, 10), n = Math.round(t * 10), cap = useCaption(real), { dist, k } = walkAt(t), l = lift(t);
  // one centimetre is enlarged when we are close: the wide view lifts by 20 px, the close view by 150
  const near = (t >= M.up + 0.3 && t < M.heavy - 0.12) || t >= M.ask - 0.15, up = 46 * l, cs = 0.40, cg = pt("case", "grip"), gx = MX - 0.47 * PX, gy = GY - 0.80 * PX - up, sway = 1.6 * l * Math.sin(t * 9);
  const bot = (q: string): P => { const p = pt("case", q); return [gx + (p[0] - cg[0]) * cs, gy + (p[1] - cg[1]) * cs]; };
  const caseMid = bot("mid"), roll = (dist * PX) / 46 * 57.3, road = (((dist * PX) % 2000) + 2000) % 2000, drop = M.heavy + 0.05, heavy = (i: number) => { const a = t - drop - i * 0.06, q = clamp01(a / 0.22), fall = q * q; return { dx: 0, dy: mix(-900, 0, fall), r: a > 0.22 ? 5 * Math.sin(a * 30) * Math.exp(-a * 7) : 0, o: a > 0 && t < M.same - 0.02 ? 1 : 0 }; };
  const light = (i: number) => { const a = t - PHRASES[0].words[3].start + 0.35 - i * 0.05; return { dx: a < 0.25 ? 0 : (a - 0.25) * (-90 + 44 * i) + 16 * Math.sin(t * 5 + i * 2), dy: a < 0.25 ? 0 : -560 * Math.pow(a - 0.25, 1.35), r: 9 * Math.sin(t * 3 + i * 1.3), o: a > 0 && t < M.up + 0.25 ? 1 : 0 }; };
  const R = pt("wheel_big", "c"), gap = near ? (t >= M.ask - 0.15 ? 150 : 150 * seg(t, M.up + 0.35, M.up + 0.65)) : 0, by = 1120;
  const q = t >= M.ask + 0.1 ? seg(t, M.ask + 0.1, M.ask + 0.5) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: PINK, overflow: "hidden" }}>
      {!near ? (
        <>
          {/* the wall: a sheet of lemon paper, bushes of 1883, the gravel path */}
          <div style={{ position: "absolute", left: 120 + 2 * (n % 2), top: 250, width: 840, height: 840, borderRadius: 430, background: LEMON, filter: SHADOW }} />
          {[0, 1, 2].map((i) => <Piece key={i} n="bush" pin="foot" x={((i * 760 - dist * PX * 0.45 + 3000) % 2280) - 380} y={GY + 40} s={[0.72, 0.95, 0.6][i]} sx={i % 2 ? -1 : 1} rot={(i - 1) * 2} z={1} />)}
          <div style={{ position: "absolute", inset: 0, zIndex: 3, filter: "drop-shadow(0 -6px 0 rgba(60,16,30,0.2))" }}>{[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: -road + i * 2000, top: GY - 34, width: 2001, height: 700, overflow: "hidden" }}><Img src={src("path")} style={{ position: "absolute", left: -24, top: 0, width: 2048, height: 700, maxWidth: "none" }} /></div>)}</div>
          <div style={{ position: "absolute", inset: 0, zIndex: 5 }}><Man t={t} caseUp={up} part="body" /></div>
          <div style={{ position: "absolute", inset: 0, zIndex: 7 }}><Man t={t} caseUp={up} part="arm" /></div>
          <div style={{ position: "absolute", inset: 0, zIndex: 6, transform: `rotate(${sway}deg)`, transformOrigin: `${gx}px ${gy}px` }}>
            <Piece n="case" pin="grip" x={gx} y={gy} s={cs} z={1} />
            {["w1", "w2"].map((w) => { const p = bot(w); return <Piece key={w} n="wheel" pin="c" x={p[0]} y={p[1] + 30} rot={roll} s={46 / 150} z={2} />; })}
          </div>
          <div style={{ position: "absolute", inset: 0, zIndex: 9 }}>
            <Letters w="ԹԵԹԵՎ" x={caseMid[0] - 226} y={caseMid[1] - 70} size={104} k={light} z={1} key0="lt" />
            <Letters w="ԾԱՆՐ" x={caseMid[0] - 258 + 3 * (n % 2)} y={caseMid[1] - 92} size={148} k={heavy} z={2} key0="hv" />
          </div>
        </>
      ) : (
        <>
          {/* close: the corner of the case, the wheel as a coarse print, and the gap as an object of its own */}
          <div style={{ position: "absolute", left: -40, right: -40, top: by - gap, height: gap + 30, background: LEMON }} />
          <Img src={src("path")} style={{ position: "absolute", left: -240 - ((dist * 900) % 500), top: by - 26, width: 2030, height: 1000, maxWidth: "none", filter: "drop-shadow(0 -8px 0 rgba(60,16,30,0.25))" }} />
          <Piece n="case" pin="w2" x={700} y={by - gap - 470 + 3 * (n % 2)} s={1.5} rot={(random(`ca${n}`) - 0.5) * 0.7} z={2} />
          <Piece n="wheel_big" pin="c" x={560} y={by - gap - R[1] * 0.56 + 10} rot={roll * 0.18} s={0.56} z={3} />
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, zIndex: 8 }}>
            <Wax seed={n} k={seg(t, M.cm - 0.1, M.cm + 0.25) + (q > 0 ? 1 : 0)} d={`M150,${by - gap + 4}L300,${by - gap + 1}M222,${by - gap + 6}L226,${by - 8}M150,${by - 4}L302,${by - 7}`} />
            <Wax seed={n + 7} k={q} w={22} d="M792,905 C800,800 960,790 956,905 C952,985 872,975 872,1050 M872,1092 L873,1098" />
          </svg>
          <div style={{ position: "absolute", left: 250, top: by - gap / 2 - 66, zIndex: 9, fontFamily: TYPE, fontSize: 124, lineHeight: 1, color: RED, opacity: t > M.cm || q > 0 ? 1 : 0, background: MILK, padding: "2px 20px 10px", transform: "rotate(-3deg)", filter: SHADOW }}>1 սմ</div>
        </>
      )}
      <Img src={src("paper")} style={{ position: "absolute", inset: 0, width: W, height: H, mixBlendMode: "multiply", opacity: 0.85, zIndex: 20 }} />
      {cap ? (
        <div style={{ position: "absolute", left: 70, width: 940, top: 1392, zIndex: 30, textAlign: "center" }}>
          {cap.p.words.map((w, i) => i > cap.cur ? null : <span key={i} style={{ display: "inline-block", margin: "0 5px 12px", padding: "4px 22px 12px", fontFamily: TYPE, fontSize: 84, lineHeight: 1.05, color: i === cap.cur ? MILK : INK, background: i === cap.cur ? INK : MILK, clipPath: `polygon(0 ${5 * random(`q${cap.i}${i}`)}%, 100% 0, ${100 - 2 * random(`u${cap.i}${i}`)}% 100%, 1% ${97 - 4 * random(`v${cap.i}${i}`)}%)`, transform: `rotate(${(random(`c${cap.i}${i}`) - 0.5) * 3.4}deg)` }}>{w.w}</span>)}
        </div>
      ) : null}
      <AbsoluteFill style={{ opacity: 0 * k * strain(t) }} />
      <Sound />
    </AbsoluteFill>
  );
};
