// karsh_portrait, version 6: one silver coin from the road of 1922 to the Royal Canadian Mint of 2019 (03_shorts/karsh_portrait: PLAN.md, script, sources).
// Real photographs carry the film. What nobody photographed is not drawn as people: it is an object in the dark under one lamp, as Karsh lit his sitters:
// the Ottoman coin, the sheet with the pencil lines, the ashtray, the burning point of the cigar, the darkroom tray.
// The photographs are not in git (this repo is public): public/karsh_portrait/ is made from karsh_portrait/assets/. Colours: everything is silver and black; orange = the cigar, red = the darkroom lamp.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { Img, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, ramp } from "../theme";
import RAW from "../data/karsh_portrait.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Lathe, RBox, Seg, Studio, Ball, clay, metal, shotAt } from "./studio";
import { Soft, keep, rnd, smooth } from "./parts/air";
import type { Puffy } from "./parts/air";
import { stop } from "./parts/film";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const P = "karsh_portrait/", NIGHT = "#07080B";

const times = (S: Timeline) => ({
  taker: S.at("hook", "Հանողը"), coin0: S.at("hook", "Իսկ"), saved: S.at("hook", "ազատել"),
  roa: S.beat("road"), left: S.at("road", "հեռանալ"), mardin: S.at("road", "Մարդինից"), foot: S.at("road", "ոտքով"),
  bon: S.beat("bones"), draws: S.at("bones", "նկարել"), caught: S.at("bones", "Նրան"),
  coi: S.beat("coin"), last: S.at("coin", "արծաթե"), rescued: S.at("coin", "ազատեց"),
  can: S.beat("canada"), uncle: S.at("canada", "քեռու"), doctor: S.at("canada", "Տղան"), photog: S.at("canada", "Բայց"),
  roo: S.beat("room"), lights: S.at("room", "Քարշը"), nobody: S.at("room", "Միայն"),
  ash: S.beat("ashtray"), lit: S.at("ashtray", "վառեց"), tray: S.at("ashtray", "մոխրաման"), kept: S.at("ashtray", "չբաժանվեց"),
  dar: S.beat("dark"), sorry: S.at("dark", "Ներեցեք"), takes: S.at("dark", "հանեց"),
  pri: S.beat("print"), eat: S.at("print", "ուտել"), moment: S.at("print", "Հենց"), shot: S.at("print", "նկարեց"),
  smi: S.beat("smile"), quote: S.at("smile", "Դուք"),
  mon: S.beat("money"), five: S.at("money", "ֆունտանոցի"), then: S.at("money", "Իսկ"), pure: S.at("money", "մաքուր"),
  clo: S.beat("close"), other: S.at("close", "Մյուս"), lies: S.at("close", "հայտնվեց"), end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = React.FC<{ t: number; T: Tm }>;

// ---------------------------------------------------------------- photographs
const SIZE = { lion: [2172, 2700], smile: [1592, 2000], road: [3838, 2300], caravan: [3024, 926], pier: [1445, 1036], declaration: [1265, 2000], family: [600, 897], karsh1938: [1375, 2000], father: [1350, 2000], speech: [1000, 795] } as const;
type Look = { x: number; y: number; k: number; sy?: number }; // the photo's pixel (x, y) lies at screen (540, sy); one of its pixels is k pixels of the screen
const mixLook = (a: Look, b: Look, u: number): Look => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), k: a.k * Math.pow(b.k / a.k, u), sy: lerp(a.sy ?? 760, b.sy ?? 760, u) });
// `lamp` 0..1: how much light is on; `edge`: the photo's top and bottom melt into the dark over this many pixels; `back`: the same photo, blurred and dark, behind one that does not fill the screen
const Pic: React.FC<{ n: keyof typeof SIZE; look: Look; lamp?: number; edge?: number; back?: boolean; tone?: string; children?: React.ReactNode }> = ({ n, look, lamp = 1, edge = 0, back, tone = "contrast(1.06)", children }) => {
  const [w, h] = SIZE[n], { x, y, k, sy = 760 } = look, left = 540 - x * k, top = sy - y * k, src = staticFile(`${P}${n}.jpg`);
  const mask = edge ? `linear-gradient(180deg, transparent 0px, #000 ${edge}px, #000 ${h * k - edge}px, transparent ${h * k}px)` : undefined;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: NIGHT }}>
      <div style={{ position: "absolute", inset: 0, filter: `grayscale(1) ${tone} brightness(${(0.02 + 0.98 * lamp).toFixed(3)})` }}>
        {back ? <Img src={src} style={{ position: "absolute", left: 540 - (w * 2100) / h / 2, top: -90, height: 2100, filter: "blur(34px) brightness(0.34)" }} /> : null}
        <Img src={src} style={{ position: "absolute", left, top, width: w * k, height: h * k, WebkitMaskImage: mask, maskImage: mask }} />
      </div>
      {children}
    </div>
  );
};
// the veil over every picture: dark corners, a dark floor for the captions
const Veil: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: k, background: "linear-gradient(0deg, rgba(7,8,11,0.94) 0%, rgba(7,8,11,0.72) 22%, rgba(7,8,11,0) 46%), radial-gradient(90% 62% at 50% 40%, rgba(7,8,11,0) 55%, rgba(7,8,11,0.62) 100%)" }} />
);
// film grain, one tile moved about 12 times a second
const grain = () => keep("karshgrain", () => {
  const c = document.createElement("canvas"); c.width = c.height = 320;
  const g = c.getContext("2d") as CanvasRenderingContext2D, d = g.createImageData(320, 320);
  for (let i = 0; i < 320 * 320; i++) { const v = 128 + (rnd(`g${i}`) - 0.5) * 210; d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = v; d.data[4 * i + 3] = 255; }
  g.putImageData(d, 0, 0);
  return c.toDataURL("image/png");
});
const Grain: React.FC<{ t: number }> = ({ t }) => { const n = Math.floor(t * 12); return <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${grain()})`, backgroundPosition: `${Math.floor(rnd(`gx${n}`, 0, 320))}px ${Math.floor(rnd(`gy${n}`, 0, 320))}px`, opacity: 0.075, mixBlendMode: "overlay", pointerEvents: "none" }} />; };
const Words: React.FC<{ on: number; lines: [string, string]; y?: number }> = ({ on, lines, y = 118 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.2, opacity: clamp01(on), textShadow: "0 4px 26px rgba(0,0,0,0.85)" }}>
    <div style={{ fontSize: 82, color: "#FFFFFF" }}>{lines[0]}</div>
    <div style={{ fontSize: 82, color: "#FFD43B" }}>{lines[1]}</div>
  </div>
);
const Note: React.FC<{ on: number; x?: number; y: number; children: React.ReactNode }> = ({ on, x = 540, y, children }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: clamp01(on), fontFamily: FONT, fontSize: 40, fontWeight: 800, color: "#F4F1EA", background: "rgba(7,8,11,0.72)", border: "2px solid rgba(244,241,234,0.45)", borderRadius: 14, padding: "8px 24px", whiteSpace: "nowrap" }}>{children}</div>
);

// ---------------------------------------------------------------- the dark room with objects
const NAMES = ["ott_a", "ott_b", "coin2019", "lion", "note5"] as const;
type TexName = (typeof NAMES)[number];
const TEX = {} as Record<TexName, THREE.Texture>;
let texDone = false;
const texLoad = () => keep("karshtex", () => Promise.all(NAMES.map((n) => new Promise<void>((ok, bad) => {
  const x = new THREE.TextureLoader().load(staticFile(`${P}${n}.jpg`), () => ok(), undefined, () => bad(new Error(`public/${P}${n}.jpg could not be loaded`)));
  x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; TEX[n] = x;
}))));
// as useLogo in studio.tsx: the picture may be taken only after a render that already has the textures
const useTex = () => {
  const [ready, setReady] = useState(texDone), [handle] = useState(() => (texDone ? null : delayRender("karsh textures")));
  useEffect(() => { if (!ready) texLoad().then(() => { texDone = true; setReady(true); }).catch((e) => cancelRender(e)); }, [ready]);
  useEffect(() => { if (ready && handle !== null) continueRender(handle); }, [ready, handle]);
  return ready;
};
type DarkP = { c: V3; h: number; yaw?: number; pitch?: number; fov?: number; light?: number; amb?: number; dir?: V3; color?: string; bg?: string; at?: V3; area?: number; children: React.ReactNode };
const Dark: React.FC<DarkP> = ({ c, h, yaw = 0, pitch = 0.1, fov = 24, light = 3, amb = 0.35, dir = [-3.4, 5.2, 4.2], color = "#F3F6FF", bg = NIGHT, at, area = 2.4, children }) => {
  const ready = useTex();
  return ready ? <Studio view={shotAt(0, [{ at: 0, c, h, yaw, pitch, fov }])} at={at ?? c} area={area} floor={false} light={light} ambient={amb} keyDir={dir} keyColor={color} shade={0.95} bg={bg} creases={0}>{children}</Studio> : null;
};

// the coin: photographs of real coins on both faces; `face` picks what is struck on the front
const coinMat = (n: TexName, dark: number) => keep(`coin|${n}|${dark}`, () => new THREE.MeshPhysicalMaterial({ map: TEX[n], bumpMap: TEX[n], bumpScale: n === "coin2019" ? 1.6 : 2.2, metalness: 0.82, roughness: 0.3, envMapIntensity: 1.7, color: new THREE.Color(dark, dark, dark * 1.02) }));
const rimMat = () => keep("coinrim", () => {
  const c = document.createElement("canvas"); c.width = 16; c.height = 4;
  const g = c.getContext("2d") as CanvasRenderingContext2D; g.fillStyle = "#fff"; g.fillRect(0, 0, 16, 4); g.fillStyle = "#555"; g.fillRect(9, 0, 7, 4);
  const x = new THREE.CanvasTexture(c); x.wrapS = THREE.RepeatWrapping; x.repeat.set(130, 1);
  return new THREE.MeshPhysicalMaterial({ color: "#C9CDD3", map: x, bumpMap: x, bumpScale: 3, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.6 });
});
const COIN_H = 0.13;
const Coin: React.FC<{ front: TexName; back: TexName; R?: number }> = ({ front, back, R = 1 }) => (
  <group scale={R}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={rimMat()} geometry={keep("coinrimgeo", () => new THREE.CylinderGeometry(1, 1, COIN_H, 160, 1, true))} castShadow />
    <mesh position={[0, 0, COIN_H / 2]} material={coinMat(front, front === "coin2019" ? 1.35 : 1.75)} geometry={keep("coinface", () => new THREE.CircleGeometry(1, 160))} castShadow receiveShadow />
    <mesh position={[0, 0, -COIN_H / 2]} rotation={[0, Math.PI, 0]} material={coinMat(back, back === "coin2019" ? 1.35 : 1.75)} geometry={keep("coinface", () => new THREE.CircleGeometry(1, 160))} castShadow receiveShadow />
  </group>
);
const Beam: React.FC<{ k?: number }> = ({ k = 1 }) => <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(46% 30% at 50% 40%, rgba(170,185,215,0.20), rgba(170,185,215,0) 72%), linear-gradient(118deg, rgba(190,205,235,0.13) 0%, rgba(190,205,235,0.05) 32%, rgba(190,205,235,0) 48%)", pointerEvents: "none" }} />;
const dust = (t: number, n: number, k: number): Puffy[] => Array.from({ length: n }, (_, i) => ({ p: [rnd(`dx${i}`, -1.7, 1.7) + 0.12 * Math.sin(t * 0.3 + i), ((rnd(`dy${i}`, 0, 4) + t * rnd(`dv${i}`, 0.03, 0.1)) % 4) - 2, rnd(`dz${i}`, 0.3, 1.5)] as V3, r: rnd(`dr${i}`, 0.006, 0.016), a: k * rnd(`da${i}`, 0.25, 0.8) }));

// ---------------------------------------------------------------- the shots
const FACE = { x: 1066, y: 690 }; // between the eyes in lion.jpg
const wide: Look = { x: 1090, y: 740, k: 0.735, sy: 735 };
const Lion: Shot = ({ t }) => <Pic n="lion" look={mixLook(wide, { ...FACE, k: 0.98, sy: 815 }, smooth(t / 6.5))} edge={150}><Veil /></Pic>;

// the old coin turns in the dark
const Turning: Shot = ({ t, T }) => {
  const u = t - T.coin0, a = -0.9 + u * 2.3;
  return (
    <>
      <Dark c={[0, 0, 0]} h={lerp(3.5, 2.9, smooth(u / 4))} pitch={0.06} light={3.4 * smooth(u / 0.7)} amb={0.55 * smooth(u / 0.7)}>
        <group rotation={[0.1, a, 0.06]}><Coin front="ott_a" back="ott_b" /></group>
        <Soft pts={dust(t, 60, 0.5)} color="#DCE4F4" />
      </Dark>
      <Beam k={smooth(u / 0.7)} /><Veil k={0.8} />
      <Note on={ramp(t, T.coin0 + 0.6, 0.3)} y={236}>նկարազարդում</Note>
    </>
  );
};
const Road: Shot = ({ t, T }) => {
  const d = T.mardin - T.roa.start, u = clamp01((t - T.roa.start) / (d + 0.4));
  return <Pic n="road" look={{ x: lerp(1000, 2650, 0.15 * u + 0.85 * smooth(u)), y: 1190 + 160 * u, k: 0.9, sy: 800 }} edge={120} tone="contrast(1.12) brightness(0.92)"><Veil /></Pic>;
};
const Caravan: Shot = ({ t, T }) => {
  const u = clamp01((t - T.mardin) / (T.bon.start - T.mardin));
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #17181A 0%, #6E6E6E 20%, #7C7C7C 42%, #2A2A2A 66%, #07080B 82%)" }}>
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "normal" }}><PicBand n="caravan" look={{ x: lerp(2350, 760, smooth(u)), y: 463, k: 1.32, sy: 800 }} /></div><Veil />
    </div>
  );
};
const PicBand: React.FC<{ n: keyof typeof SIZE; look: Look }> = ({ n, look }) => {
  const [w, h] = SIZE[n], { x, y, k, sy = 760 } = look, m = `linear-gradient(180deg, transparent 0px, #000 ${190}px, #000 ${h * k - 170}px, transparent ${h * k}px)`;
  return <Img src={staticFile(`${P}${n}.jpg`)} style={{ position: "absolute", left: 540 - x * k, top: sy - y * k, width: w * k, height: h * k, filter: "grayscale(1) contrast(1.15)", WebkitMaskImage: m, maskImage: m }} />;
};

// ---- the sheet on the ground: the pencil lines, the shadow, the coin
type P2 = [number, number];
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, rot = 0, n = 26): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const scribble = (cx: number, cy: number, r: number): P2[] => Array.from({ length: 34 }, (_, i) => { const a = i * 0.62, q = r * (1 - i / 46); return [cx + q * Math.cos(a), cy + q * 1.1 * Math.sin(a)]; });
// a skull in the heap as a child far away sees it: a round vault, sometimes two dark hollows; no teeth, no grin
const skull = (cx: number, cy: number, r: number, rot: number, face = false): P2[][] => {
  const q = (x: number, y: number): P2 => [cx + r * (x * Math.cos(rot) - y * Math.sin(rot)), cy + r * (x * Math.sin(rot) + y * Math.cos(rot))];
  return [arc(cx, cy, r, r * 0.86, 2.75, 6.6, rot), [q(-0.9, 0.36), q(-0.74, 0.62), q(-0.4, 0.8), q(0.05, 0.84), q(0.5, 0.78), q(0.86, 0.44), q(0.95, 0.2)], arc(cx, cy, r * 0.84, r * 0.7, 3.4, 4.6, rot), arc(cx, cy, r * 0.7, r * 0.56, 3.5, 4.3, rot),
    ...(face ? [scribble(...q(-0.3, 0.3), r * 0.2), scribble(...q(-0.3, 0.3), r * 0.15), scribble(...q(0.34, 0.26), r * 0.19), scribble(...q(0.34, 0.26), r * 0.14)] : [])];
};
const bone = (x0: number, y0: number, x1: number, y1: number, w = 9): P2[][] => {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, at = (s: number, o: number): P2 => [x0 + ux * s - uy * o, y0 + uy * s + ux * o];
  return [[at(0, w * 1.5), at(14, w * 0.8), at(L * 0.5, w * 0.6), at(L - 14, w * 0.8), at(L, w * 1.5), at(L + 7, w * 0.4), at(L + 3, 0), at(L + 7, -w * 0.5), at(L, -w * 1.5), at(L - 14, -w * 0.8), at(L * 0.5, -w * 0.6), at(14, -w * 0.8), at(0, -w * 1.5), at(-7, -w * 0.4), at(-3, 0), at(-7, w * 0.5), at(0, w * 1.5)]];
};
const ribs = (cx: number, cy: number, r: number, n = 5): P2[][] => Array.from({ length: n }, (_, i) => arc(cx + i * r * 0.34, cy + i * 3, r * 0.5, r, -1.9, 1.3, 0.12, 14));
const hatch = (x0: number, y0: number, w: number, h: number, n: number): P2[][] => Array.from({ length: n }, (_, i) => [[x0 + (i * w) / n, y0 + h * rnd(`hh${x0}${i}`, 0.6, 1)], [x0 + (i * w) / n + 26, y0]]);
const DRAWING: P2[][] = [
  [[60, 300], [190, 262], [300, 284], [450, 226], [590, 268], [720, 238], [850, 262]], [[90, 330], [260, 318], [420, 330]],
  [[96, 1010], [150, 900], [236, 800], [330, 700], [430, 634], [520, 612], [610, 650], [700, 740], [780, 850], [828, 1000]],
  ...skull(438, 706, 50, -0.2), ...bone(486, 742, 640, 700, 7), ...skull(560, 770, 54, 0.3, true), ...bone(300, 800, 420, 760, 7), ...skull(330, 868, 56, -0.35, true), ...ribs(610, 872, 62), ...bone(400, 830, 560, 862, 7), ...skull(462, 924, 52, 0.1), ...bone(150, 958, 290, 930, 7), ...bone(520, 968, 742, 930, 7), ...skull(236, 1004, 44, 0.5), ...bone(320, 1006, 520, 990, 7), ...bone(420, 960, 400, 1030, 6), ...skull(712, 1000, 48, -0.1), ...ribs(560, 1012, 36, 4), ...bone(640, 780, 730, 860, 6), ...bone(230, 880, 280, 940, 6),
  ...hatch(150, 900, 200, 60, 14), ...hatch(380, 780, 210, 50, 15), ...hatch(620, 930, 160, 60, 12), ...hatch(120, 1040, 330, 50, 26), ...hatch(480, 1046, 340, 48, 26), ...hatch(300, 950, 280, 46, 18), [[50, 1062], [240, 1092], [430, 1084], [650, 1100], [860, 1068]],
];
const lens = DRAWING.map((s) => s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0) + 26), TOTAL = lens.reduce((a, b) => a + b, 0);
// the sheet with the first `p` (0..1) of the drawing on it; also where the pencil is, in the sheet's own pixels
const drawSheet = (g: CanvasRenderingContext2D, p: number): P2 => {
  g.fillStyle = "#E3DBC9"; g.fillRect(0, 0, 900, 1215);
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${rnd(`c${i}`) > 0.5 ? "120,98,66" : "255,250,236"},${rnd(`ca${i}`, 0.02, 0.09)})`; g.beginPath(); g.ellipse(rnd(`cx${i}`, 0, 900), rnd(`cy${i}`, 0, 1215), rnd(`cr${i}`, 3, 46), rnd(`cs${i}`, 2, 24), rnd(`co${i}`, 0, 3), 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 610); g.lineTo(900, 598); g.moveTo(452, 0); g.lineTo(446, 1215); g.stroke();
  const rub = clamp01(p * 1.3 - 0.2), gr = g.createRadialGradient(470, 900, 40, 470, 900, 370); gr.addColorStop(0, `rgba(60,56,54,${0.34 * rub})`); gr.addColorStop(0.7, `rgba(60,56,54,${0.16 * rub})`); gr.addColorStop(1, "rgba(60,56,54,0)"); g.fillStyle = gr; g.fillRect(60, 560, 800, 560);
  let left = p * TOTAL, tip: P2 = DRAWING[0][0];
  g.lineCap = "round"; g.lineJoin = "round";
  for (let s = 0; s < DRAWING.length && left > 0; s++) {
    for (let pass = 0; pass < 2; pass++) {
      let q = left; g.beginPath(); g.moveTo(DRAWING[s][0][0] + pass * 2.4, DRAWING[s][0][1] + pass * 1.6);
      for (let i = 1; i < DRAWING[s].length && q > 0; i++) {
        const a = DRAWING[s][i - 1], b = DRAWING[s][i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, q / d), j = (z: string) => rnd(`${s}|${i}|${pass}|${z}`, -1.7, 1.7);
        tip = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; g.lineTo(tip[0] + j("x"), tip[1] + j("y")); q -= d;
      }
      g.strokeStyle = pass ? "rgba(58,54,52,0.34)" : "rgba(46,43,42,0.66)"; g.lineWidth = pass ? 2.2 : 3.5; g.stroke();
    }
    left -= lens[s];
  }
  return tip;
};
const SHEET_W = 1, SHEET_H = 1.35;
const sheet = () => keep("karshsheet", () => { const c = document.createElement("canvas"); c.width = 900; c.height = 1215; const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return { g: c.getContext("2d") as CanvasRenderingContext2D, x, m: new THREE.MeshStandardMaterial({ map: x, roughness: 0.96, envMapIntensity: 0.4 }) }; });
const sheetGeo = () => keep("sheetgeo", () => { const g = new THREE.PlaneGeometry(SHEET_W, SHEET_H, 24, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.012 + 0.05 * Math.pow(Math.abs(x) * 2, 3) * (0.5 + 0.5 * Math.sin(y * 3 + 1)) + 0.03 * Math.pow(Math.max(0, y / SHEET_H + 0.1), 2) * 2); } g.computeVertexNormals(); return g; });
const earth = () => keep("earthmat", () => {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d") as CanvasRenderingContext2D; g.fillStyle = "#4A453F"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = rnd(`e${i}`) > 0.5; g.fillStyle = v ? `rgba(150,140,126,${rnd(`ea${i}`, 0.03, 0.2)})` : `rgba(18,16,14,${rnd(`eb${i}`, 0.05, 0.3)})`; g.beginPath(); g.ellipse(rnd(`ex${i}`, 0, 1024), rnd(`ey${i}`, 0, 1024), rnd(`er${i}`, 1, 9), rnd(`es${i}`, 1, 6), rnd(`et${i}`, 0, 3), 0, 7); g.fill(); }
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(3, 3); x.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: x, bumpMap: x, bumpScale: 5, roughness: 1, envMapIntensity: 0.3 });
});
const STONES = Array.from({ length: 70 }, (_, i) => ({ a: rnd(`sa${i}`, 0, 6.28), d: rnd(`sd${i}`, 0.78, 2.6), r: rnd(`sr${i}`, 0.012, 0.06), v: rnd(`sv${i}`, 0.5, 1) }));
const onSheet = (p: P2): V3 => [(p[0] / 900 - 0.5) * SHEET_W, 0.03, (p[1] / 1215 - 0.5) * SHEET_H];
const shade = () => keep("mansshadow", () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 768; const g = c.getContext("2d") as CanvasRenderingContext2D; g.filter = "blur(14px)"; g.fillStyle = "#000";
  g.beginPath(); g.ellipse(256, 190, 74, 92, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(206, 250); g.quadraticCurveTo(90, 300, 70, 440); g.lineTo(60, 768); g.lineTo(452, 768); g.lineTo(442, 440); g.quadraticCurveTo(422, 300, 306, 250); g.closePath(); g.fill();
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.8, depthWrite: false });
});
// a coin dropped flat: it falls, then rolls round on its edge faster and faster until it lies still
const settle = (u: number, fall = 0.34, roll = 1.25) => {
  if (u < 0) return null;
  if (u < fall) { const k = u / fall; return { y: 1.5 * (1 - k * k) + 0.2, tilt: 0.95, turn: u * 9 }; }
  const v = clamp01((u - fall) / roll), tilt = 0.95 * Math.pow(1 - v, 1.35); // the angle to the ground
  return { y: 0, tilt, turn: 3.06 + 7 * (1 - Math.pow(1 - v, 0.55)) * 3.2 };
};
const Ground: Shot = ({ t, T }) => {
  const s = sheet(), stopAt = T.caught + 0.12, p = 0.94 * clamp01((t - T.bon.start - 0.25) / (stopAt - T.bon.start - 0.25));
  const tip = drawSheet(s.g, p); s.x.needsUpdate = true;
  const cu = smooth((t - T.caught - 0.1) / 0.55), lift = smooth((t - T.last + 1.1) / 0.8), hand = onSheet(tip), drop = smooth((t - stopAt) / 0.5);
  const u = t - T.last, c = settle(u), R = 0.115, land: V3 = [0.14, 0, -0.33], push = smooth((t - T.last + 0.5) / 2.6);
  const pen: V3 = [hand[0] + drop * 0.34, hand[1] + 0.012, hand[2] + drop * 0.3];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, filter: "grayscale(0.86) contrast(1.06)" }}><Dark c={[lerp(0, 0.1, push), 0, lerp(-0.02, -0.2, push)]} h={lerp(1.72, 0.72, push)} yaw={0.05} pitch={lerp(1.24, 0.98, push)} light={2.7} amb={0.42} dir={[-2.6, 3.6, -1.6]} color="#FFF3DF" at={[0, 0, 0]} area={2.2}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={earth()} receiveShadow><planeGeometry args={[9, 9]} /></mesh>
        {STONES.map((q, i) => <Ball key={i} at={[Math.cos(q.a) * q.d, q.r * 0.3, Math.sin(q.a) * q.d]} r={[q.r, q.r * 0.6, q.r * 0.8]} mat={clay(q.v > 0.75 ? "#8A8378" : "#5D574F", { rough: 1 })} />)}
        <mesh rotation={[-Math.PI / 2, 0, 0.03]} geometry={sheetGeo()} material={s.m} castShadow receiveShadow />
        <Seg a={pen} b={[pen[0] + lerp(0.2, 0.42, drop), pen[1] + lerp(0.36, 0.004, drop), pen[2] + lerp(0.16, 0.06, drop)]} r={0.017} mat={clay("#2C2A2A", { rough: 0.5 })} />
        <mesh rotation={[-Math.PI / 2, 0, 0.35]} position={[lerp(-1.9, -0.12, cu) - 1.6 * lift, 0.075, lerp(-1.7, -0.05, cu) - 1.4 * lift]} material={shade()}><planeGeometry args={[1.7, 2.5]} /></mesh>
        {c ? <group position={[land[0], 0.045 + c.y + R * Math.sin(c.tilt), land[2]]} rotation={[0, c.turn, 0]}><group rotation={[-Math.PI / 2 + c.tilt, 0, 0]}><group rotation={[0, 0, -c.turn * 0.96]}><Coin front="ott_a" back="ott_b" R={R} /></group></group></group> : null}
      </Dark></div>
      <Veil k={0.9} />
      <Note on={ramp(t, T.bon.start + 0.2, 0.3)} y={236}>նկարազարդում</Note>
    </>
  );
};

const Canada: Shot = ({ t, T }) => {
  if (t < T.uncle) { const u = clamp01((t - T.can.start) / (T.uncle - T.can.start)); return <Pic n="pier" look={{ x: lerp(760, 620, u), y: lerp(470, 440, u), k: lerp(1.86, 2.0, u), sy: 800 }} edge={90} back><Veil /></Pic>; }
  if (t < T.doctor) { const u = smooth((t - T.uncle) / 1.6); return <Pic n="declaration" look={mixLook({ x: 632, y: 760, k: 0.95, sy: 760 }, { x: 560, y: 560, k: 1.42, sy: 760 }, u)} tone="contrast(1.05) brightness(0.86)"><Veil /></Pic>; }
  const u = clamp01((t - T.doctor) / (T.roo.start - T.doctor)), v = smooth((t - T.photog + 0.2) / 1.0);
  return (
    <Pic n="family" look={mixLook({ x: 384 - 14 * u, y: 170, k: 3.5, sy: 700 }, { x: 300, y: 430, k: 1.74, sy: 800 }, v)} edge={60} back tone="contrast(1.08)"><Veil />
      <Note on={ramp(t, T.photog + 0.7, 0.3)} y={1176}>լուսանկարիչը՝ քեռին</Note>
    </Pic>
  );
};
const Room: Shot = ({ t, T }) => {
  if (t < T.lights) { const u = clamp01((t - T.roo.start) / (T.lights - T.roo.start)); return <Pic n="speech" look={mixLook({ x: 520, y: 400, k: 1.75, sy: 760 }, { x: 580, y: 430, k: 2.6, sy: 760 }, smooth(u))} edge={110} back tone="contrast(1.05) brightness(1.5)"><Veil /></Pic>; }
  const u = t - T.lights, on = clamp01(0.75 * smooth((u - 0.35) / 0.12) - 0.4 * clamp01(1 - Math.abs(u - 0.62) / 0.08) + 0.25 * smooth((u - 1.2) / 0.14)), off = 1 - smooth((t - T.nobody - 0.3) / 1.6) * 0.72;
  return <Pic n="karsh1938" look={mixLook({ x: 640, y: 1150, k: 0.98, sy: 860 }, { x: 665, y: 1240, k: 1.1, sy: 810 }, smooth(u / 5))} lamp={on * off} edge={260}><Veil /></Pic>;
};

// ---- the burning point in the dark, and the ashtray that stays empty
const cigarAt = (t: number, T: Tm): { p: V3; k: number } => { const q = clamp01((t - T.takes) / 0.42), e = q * q; return { p: [lerp(0, 2.1, e), lerp(0.62, -0.2, e) + 0.35 * Math.sin(Math.PI * e), lerp(0, 0.9, e)], k: e }; };
const GLOW = "#FF6A1C";
const tableFade = () => keep("tablefade", () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d") as CanvasRenderingContext2D, d = g.createRadialGradient(128, 140, 8, 128, 128, 112); d.addColorStop(0, "#fff"); d.addColorStop(0.45, "#999"); d.addColorStop(1, "#000"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = d; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); });
const Cigar: Shot = ({ t, T }) => {
  const lit = smooth((t - T.lit + 0.1) / 0.5), flare = clamp01(1 - Math.abs(t - T.lit - 0.15) / 0.55), puff = 0.72 + 0.28 * Math.sin(t * 2.1) + 0.06 * Math.sin(t * 9.7);
  const { p, k } = cigarAt(t, T), gone = t > T.takes + 0.42, heat = lit * (puff + 1.5 * flare) * (gone ? 0 : 1);
  const slide = smooth((t - T.tray + 0.25) / 0.75) * (1 - smooth((t - T.kept - 0.2) / 0.8)), ax = lerp(2.3, 0.02, slide), push = smooth((t - T.dar.start - 0.2) / 3.4);
  const inTray = t > T.tray - 0.4 && t < T.kept + 1.4, tail = Array.from({ length: 7 }, (_, i) => cigarAt(t - i * 0.022, T).p);
  const smoke: Puffy[] = lit <= 0 ? [] : Array.from({ length: 46 }, (_, i) => {
    const life = 3.4, q = ((t * 1 + (i * life) / 46) % life) / life, born = t - q * life, on = born > T.lit ? 1 : 0, b = cigarAt(born, T).p, away = born > T.takes ? 0 : 1;
    return { p: [b[0] - 0.42 + 0.17 * Math.sin(q * 5 + i * 0.4 + t * 0.5) * q * 1.6, b[1] + 0.05 + q * 1.75, b[2] + 0.42 + 0.1 * Math.cos(i)] as V3, r: 0.03 + 0.17 * q, a: 0.13 * on * away * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.05)) };
  });
  const tip: V3 = [p[0] - 0.42, p[1] + 0.03, p[2] + 0.42];
  return (
    <>
      <Dark c={[lerp(-0.12, -0.34, push), lerp(0.02, 0.72, push), 0.2]} h={lerp(2.9, 1.7, push)} pitch={0.16} light={inTray ? 3.2 * Math.max(slide, 0.02) : 0.02} amb={0.1 + 0.55 * slide} dir={[2.6, 4.4, 1.6]} at={[0, 0, 0]}>
        {inTray ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.98, 0]} receiveShadow material={keep("tablem", () => new THREE.MeshPhysicalMaterial({ color: "#1B1D23", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 0.12, alphaMap: tableFade(), transparent: true }))}><planeGeometry args={[7, 5]} /></mesh> : null}
        {inTray ? (
          <group position={[ax, -0.98, 0.35]}>
            <Lathe at={[0, 0, 0]} name="ashtray" pts={[[0, 0.03], [0.4, 0.03], [0.6, 0.02], [0.68, 0.1], [0.7, 0.26], [0.62, 0.29], [0.53, 0.2], [0.42, 0.1], [0, 0.09]]} mat={metal("#C6CBD2", { rough: 0.24, env: 1.25 })} />
            {[0, 1, 2, 3].map((i) => <RBox key={i} at={[0.62 * Math.cos(i * 1.571 + 0.5), 0.285, 0.62 * Math.sin(i * 1.571 + 0.5)]} rot={[0, -(i * 1.571 + 0.5), 0]} size={[0.24, 0.035, 0.13]} r={0.016} mat={metal("#AEB4BC", { rough: 0.3 })} />)}
          </group>
        ) : null}
        {lit > 0 && !gone ? (
          <>
            <Seg a={[p[0] + 0.36, p[1] - 0.03, p[2] - 0.36]} b={[p[0] - 0.385, p[1] + 0.028, p[2] + 0.385]} r={0.072} mat={clay("#5A3A24", { rough: 0.85 })} />
            <Seg a={[p[0] + 0.12, p[1] - 0.01, p[2] - 0.12]} b={[p[0] + 0.05, p[1] - 0.004, p[2] - 0.05]} r={0.0745} mat={clay("#C9A54A", { rough: 0.4, metal: 0.6 })} />
            <Ball at={tip} r={[0.066, 0.066, 0.066]} mat={keep("emberm", () => new THREE.MeshBasicMaterial({ color: "#FFB257", toneMapped: false }))} shadow={false} />
            <pointLight position={[tip[0] - 0.12, tip[1] + 0.05, tip[2] + 0.18]} color={GLOW} intensity={1.5 * heat} distance={3.4} decay={1.7} />
          </>
        ) : null}
        <Soft pts={smoke} color={"#C9B8AC"} />
        {k > 0 && !gone ? <Soft pts={tail.map((q, i) => ({ p: [q[0] - 0.42, q[1] + 0.03, q[2] + 0.42] as V3, r: 0.07, a: 0.5 * (1 - i / 7) }))} color={GLOW} /> : null}
        {lit > 0 && !gone ? <Soft pts={[{ p: tip, r: 0.42, a: 0.34 * heat }, { p: tip, r: 0.16, a: 0.6 * heat }]} color={GLOW} /> : null}
      </Dark>
      <Veil k={0.7} />
    </>
  );
};

// ---- the darkroom: the portrait comes up on the paper
const dev = { value: 0 };
const paperMat = () => keep("devpaper", () => {
  const m = new THREE.MeshStandardMaterial({ map: TEX.lion, roughness: 0.55, envMapIntensity: 0.25 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uDev = dev;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDev;").replace("#include <map_fragment>", "#include <map_fragment>\nfloat dk = 1.0 - dot(sampledDiffuseColor.rgb, vec3(0.333)); float up = smoothstep(0.0, 1.0, uDev * 2.0 - (1.0 - dk) * 1.0); diffuseColor.rgb = vec3(1.0 - dk * up) * 0.97;");
  };
  return m;
});
const ripple = () => keep("ripple", () => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d") as CanvasRenderingContext2D, d = g.createImageData(256, 256), w = Math.PI / 128;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = 128 + 34 * Math.sin(w * (2 * x + y)) + 30 * Math.sin(w * (3 * y - x) + 1) + 22 * Math.sin(w * (5 * x + 2 * y) + 2) + 14 * Math.sin(w * (4 * x - 7 * y)); d.data.set([v, v, v, 255], 4 * (y * 256 + x)); }
  g.putImageData(d, 0, 0); const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(2.2, 2.8); return x;
});
const Tray: Shot = ({ t, T }) => {
  const u = t - T.pri.start; dev.value = clamp01((u - 0.5) / Math.max(1.5, T.moment - T.pri.start - 1.1));
  const r = ripple(); r.offset.set(0.05 * t + 0.03 * Math.sin(t * 1.4), 0.04 * Math.sin(t * 1.1)); const rock = 0.012 * Math.sin(t * 1.7), RED = "#FF2414", k = smooth(u / 0.6);
  return (
    <>
      <Dark c={[0, 0, lerp(0.04, -0.1, smooth(u / 6))]} h={lerp(1.5, 1.12, smooth(u / 6))} yaw={0.06} pitch={1.28} light={4.6 * k} amb={0.22 * k} dir={[-1.8, 4.4, -2.4]} color={RED} bg="#0A0203" at={[0, 0, 0]} area={2}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, 0]} receiveShadow material={clay("#7A5A44", { rough: 0.9, env: 0.1 })}><planeGeometry args={[8, 8]} /></mesh>
        <group rotation={[rock, 0, rock * 0.6]}>
          <RBox at={[0, -0.09, 0]} size={[1.52, 0.04, 1.86]} r={0.015} mat={clay("#E9E4DA", { rough: 0.4, env: 0.2 })} />
          {([[0, -0.94, 1.56, 0.06], [0, 0.94, 1.56, 0.06], [-0.77, 0, 0.06, 1.94], [0.77, 0, 0.06, 1.94]] as const).map(([x, z, w, d], i) => <RBox key={i} at={[x, -0.01, z]} size={[w, 0.2, d]} r={0.028} mat={clay("#E9E4DA", { rough: 0.35, coat: 0.5, env: 0.25 })} />)}
          <group position={[0.012 * Math.sin(t * 0.9), -0.05, 0.01 * Math.cos(t * 0.7)]} rotation={[0, 0.045 + 0.01 * Math.sin(t * 0.8), 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#F5F1E8", { rough: 0.6, env: 0.2 })}><planeGeometry args={[1.22, 1.5]} /></mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} receiveShadow material={paperMat()}><planeGeometry args={[1.12, 1.392]} /></mesh>
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={keep("bath", () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.13, roughness: 0.08, metalness: 0, bumpMap: ripple(), bumpScale: 9, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2, depthWrite: false }))}><planeGeometry args={[1.48, 1.82]} /></mesh>
        </group>
      </Dark>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(70% 46% at 46% 36%, rgba(255,40,20,0.16), rgba(120,0,0,0.10) 60%, rgba(10,0,0,0.55) 100%)" }} /><Veil k={0.75} />
    </>
  );
};
const Shown: Shot = ({ t, T }) => { const u = t - T.moment; return <Pic n="lion" look={mixLook({ x: 1080, y: 860, k: 0.86, sy: 780 }, { ...FACE, y: 720, k: 1.5, sy: 740 }, smooth(u / 3.6))} edge={90}><Veil /></Pic>; };
const Smile: Shot = ({ t, T }) => { const u = clamp01((t - T.smi.start) / (T.mon.start - T.smi.start)); return <Pic n="smile" look={mixLook({ x: 830, y: 620, k: 1.05, sy: 780 }, { x: 830, y: 480, k: 1.42, sy: 760 }, smooth(u))} edge={90}><Veil /></Pic>; };

const Banknote: Shot = ({ t, T }) => {
  const u = t - T.mon.start, k = smooth((t - T.five + 0.9) / 1.6), W5 = 2.4, H5 = (W5 * 621) / 1197;
  const geo = keep("notegeo", () => { const g = new THREE.PlaneGeometry(W5, H5, 48, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 2.1 + 0.4) + 0.02 * Math.sin(p.getY(i) * 4)); g.computeVertexNormals(); return g; });
  return (
    <>
      <Dark c={[0, lerp(0, 0.05, k), 0]} h={lerp(2.45, 1.2, k)} pitch={0.04} light={2.6 * smooth(u / 0.5)} amb={0.7}>
        <group rotation={[-0.08, lerp(-0.42, -0.06, smooth(u / 2.6)), lerp(0.1, 0.03, k)]}><mesh geometry={geo} material={keep("note", () => new THREE.MeshStandardMaterial({ map: TEX.note5, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.5 }))} castShadow /></group>
        <Soft pts={dust(t, 40, 0.4)} color="#DCE4F4" />
      </Dark>
      <Beam k={0.7} /><Veil k={0.8} />
    </>
  );
};
// the coin of the beginning spins again; seen edge-on it changes, and it stops as the coin of 2019
const Struck: Shot = ({ t, T }) => {
  const t1 = T.pure + 0.35, u = clamp01((t - T.then) / (t1 - T.then)), turns = 4, a = 2 * Math.PI * turns * (1 - Math.pow(1 - u, 1.9)), n = Math.floor((a + Math.PI / 2) / (2 * Math.PI)), sway = t > t1 ? 0.2 * Math.sin((t - t1) * 0.9) : 0;
  const back = Math.floor((a - Math.PI / 2) / (2 * Math.PI)) >= turns - 1 ? "coin2019" : "ott_b";
  return (
    <>
      <Dark c={[0, 0, 0]} h={lerp(3.3, 2.5, smooth((t - T.then) / 5))} pitch={0.03} light={3.4} amb={0.6} dir={[-3.4 + 5.5 * smooth((t - t1) / 3.5), 4.6, 4.4]}>
        <group rotation={[0.05 * (1 - u), a + sway, 0]}><Coin front={n >= turns - 1 ? "coin2019" : "ott_a"} back={back} /></group>
        <Soft pts={dust(t, 60, 0.5)} color="#DCE4F4" />
      </Dark>
      <Beam /><Veil k={0.8} />
      <Note on={ramp(t, t1 + 0.2, 0.3) * (1 - ramp(t, T.clo.start - 0.3, 0.2))} y={236}>999,9 հարգի արծաթ, 700 հատ</Note>
    </>
  );
};
const Father: Shot = ({ t, T }) => { const u = clamp01((t - T.clo.start) / (T.other - T.clo.start)); return <Pic n="father" look={mixLook({ x: 640, y: 800, k: 1.2, sy: 780 }, { x: 560, y: 722, k: 1.36, sy: 770 }, smooth(u))} tone="contrast(1.05) brightness(0.9)"><Veil /><Note on={ramp(t, T.clo.start + 0.5, 0.3)} y={1200}>հայրն ու որդին, մոտ 1948</Note></Pic>; };
const Last: Shot = ({ t, T }) => {
  const u = t - T.other;
  return (
    <>
      <Dark c={[0, lerp(0, 0.1, smooth(u / 4)), 0]} h={lerp(2.7, 1.9, smooth(u / 4.2))} pitch={0.03} light={3.7} amb={0.8} dir={[lerp(-2.4, 3.6, smooth(u / 4)), 3.6, 5]}>
        <group rotation={[0, 0.34 - 0.42 * smooth(u / 3.6), 0]}><Coin front="coin2019" back="ott_b" /></group>
        <Soft pts={dust(t, 60, 0.5)} color="#DCE4F4" />
      </Dark>
      <Beam /><Veil k={0.75} />
    </>
  );
};

const plan = (T: Tm): [number, Shot][] => [[-1, Lion], [T.coin0 - 0.08, Turning], [T.roa.start - 0.05, Road], [T.mardin - 0.05, Caravan], [T.bon.start - 0.05, Ground], [T.can.start - 0.05, Canada], [T.roo.start - 0.05, Room], [T.ash.start - 0.05, Cigar], [T.pri.start - 0.05, Tray], [T.moment - 0.04, Shown], [T.smi.start - 0.05, Smile], [T.mon.start - 0.05, Banknote], [T.then - 0.05, Struck], [T.clo.start - 0.05, Father], [T.other - 0.05, Last]];
const HARD: Shot[] = [Shown]; // cuts without a dip: the white lamp goes on at once
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), cuts: [number, Shot][] = [...plan(T), [T.end + 0.25, Lion]];
  const n = cuts.filter(([c], i) => i === 0 || t >= c).length - 1, Sh = cuts[n][1], back = n === cuts.length - 1;
  const dip = Math.max(0, ...cuts.slice(1).map(([c, X]) => (HARD.includes(X) ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.18))));
  const click = T.takes + 1.15, flash = t >= click ? Math.exp(-(t - click) * 7) : 0, lamp = t >= T.moment - 0.04 ? 0.8 * Math.exp(-(t - T.moment + 0.04) * 6) : 0;
  const title = back ? ramp(t, T.end + 0.35, 0.4) : 1 - ramp(t, T.coin0 - 0.6, 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, background: NIGHT }}>
      <Sh key={back ? "back" : n} t={back ? 0 : t} T={T} />
      <Grain t={t} />
      <div style={{ position: "absolute", inset: 0, background: NIGHT, opacity: clamp01(dip) }} />
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: clamp01(Math.max(flash, lamp)) }} />
      <Words on={title} lines={["Ո՞վ վերցրեց", "Չերչիլի սիգարը"]} />
    </div>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "swish" }, { t: T.coin0, name: "whoosh" }, { t: T.saved, name: "chime" }, { t: T.bon.start + 0.3, name: "tick" }, { t: T.caught + 0.12, name: "thud" }, { t: T.last + 0.34, name: "ding" }, { t: T.uncle, name: "swish" }, { t: T.lights + 0.35, name: "click" }, { t: T.lights + 1.2, name: "click" }, { t: T.lit - 0.1, name: "whoosh" }, { t: T.tray - 0.2, name: "swish" }, { t: T.kept + 0.4, name: "swish" }, { t: T.takes, name: "whoosh" }, { t: T.takes + 1.15, name: "click" }, { t: T.moment, name: "click" }, { t: T.then, name: "whoosh" }, { t: T.pure + 0.35, name: "ding" }, { t: T.lies, name: "chime" }];
};
export const KARSH: StudioDef = { id: "Karsh3D", short: "karsh_portrait", page: [NIGHT, NIGHT], raw: RAW, Scene, cues, ownTitle: ["hook", "coin", "room"] };
