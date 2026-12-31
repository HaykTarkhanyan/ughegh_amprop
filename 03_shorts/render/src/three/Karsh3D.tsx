// karsh_portrait, version 7: the mask. How Yousuf Karsh got to know people before he pressed the button (03_shorts/karsh_portrait: PLAN.md, script, FACTS.md).
// Real photographs carry the film. What nobody photographed is not drawn as people: it is an object in the dark under one lamp, as Karsh lit his sitters:
// the burning point of the cigar, a cocktail glass, a telephone, the darkroom tray, a picture on a museum wall. (Version 6, the silver coin, with its own objects: commit d8d3092.)
// The photographs are not in git (this repo is public): public/karsh_portrait/ is made from karsh_portrait/assets/ (tools/non_essential/karsh_pictures.py). Colours: silver and black; orange = the cigar, red = the darkroom lamp.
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
  mas: S.beat("mask"), falls: S.at("mask", "Երբեմն"), hunt: S.at("mask", "պետք"),
  cig: S.beat("cigar"), lit: S.beat("cigar").start - 1.2, tray: S.at("cigar", "մոխրաման"), kept: S.at("cigar", "սպասեց"), sorry: S.at("cigar", "Ներեցեք"), takes: S.at("cigar", "հանեց"),
  fel: S.beat("fell"), slo: S.beat("slow"), first: S.at("slow", "նախ"),
  bar: S.beat("bar"), taste: S.at("bar", "փորձի"),
  nin: S.beat("nine"), asks: S.at("nine", "Հեմինգուեյը"), ready: S.at("nine", "Քարշը"), god: S.at("nine", "Աստված"),
  shy: S.beat("shy"), found: S.at("shy", "Իսկ"), shyest: S.at("shy", "ամենաամաչկոտ"),
  wai: S.beat("wait"),
  act: S.beat("actor"), cannot: S.at("actor", "Ներեցեք"), hou: S.beat("hours"),
  bac: S.beat("bach"), moved: S.at("bach", "Քարշն"), forgot: S.at("bach", "չկարողացավ"),
  bck: S.beat("back"), face: S.at("back", "Դեմքը"),
  mus: S.beat("museum"), old: S.at("museum", "ծերունի"), asked: S.at("museum", "հարցրեց"),
  lis: S.beat("listen"), music: S.at("listen", "երաժշտություն"), end: stop(S) + 0.5,
});
type Tm = ReturnType<typeof times>;
type Shot = React.FC<{ t: number; T: Tm }>;

// ---------------------------------------------------------------- photographs
const SIZE = { lion: [2172, 2700], karsh1938: [1375, 2000], negative: [1750, 2000], both: [1601, 2000], hemingway: [1590, 2000], keller: [1567, 2000], castro: [2491, 2000], castro_eyes: [1578, 2000], casals_play: [1620, 2000], casals_face: [1524, 2000], casals_back: [1583, 2000] } as const;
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
const NAMES = ["hemingway", "casals_back"] as const;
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

const dust = (t: number, n: number, k: number): Puffy[] => Array.from({ length: n }, (_, i) => ({ p: [rnd(`dx${i}`, -1.7, 1.7) + 0.12 * Math.sin(t * 0.3 + i), ((rnd(`dy${i}`, 0, 4) + t * rnd(`dv${i}`, 0.03, 0.1)) % 4) - 2, rnd(`dz${i}`, 0.3, 1.5)] as V3, r: rnd(`dr${i}`, 0.006, 0.016), a: k * rnd(`da${i}`, 0.25, 0.8) }));

// ---------------------------------------------------------------- the shots
const FACE = { x: 1066, y: 690 }; // between the eyes in lion.jpg
const wide: Look = { x: 1090, y: 740, k: 0.735, sy: 735 };
const Lion: Shot = ({ t }) => <Pic n="lion" look={mixLook(wide, { ...FACE, k: 0.98, sy: 815 }, smooth(t / 6.5))} edge={150}><Veil /></Pic>;

// ---- the burning point in the dark, and the ashtray that stays empty
const cigarAt = (t: number, T: Tm): { p: V3; k: number } => { const q = clamp01((t - T.takes) / 0.42), e = q * q; return { p: [lerp(0, 2.1, e), lerp(0.62, -0.2, e) + 0.35 * Math.sin(Math.PI * e), lerp(0, 0.9, e)], k: e }; };
const GLOW = "#FF6A1C";
const tableFade = () => keep("tablefade", () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d") as CanvasRenderingContext2D, d = g.createRadialGradient(128, 140, 8, 128, 128, 112); d.addColorStop(0, "#fff"); d.addColorStop(0.45, "#999"); d.addColorStop(1, "#000"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = d; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); });
const tableMat = () => keep("tablem", () => new THREE.MeshPhysicalMaterial({ color: "#1B1D23", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 0.12, alphaMap: tableFade(), transparent: true }));
const Cigar: Shot = ({ t, T }) => {
  const lit = smooth((t - T.lit + 0.1) / 0.5), flare = clamp01(1 - Math.abs(t - T.lit - 0.15) / 0.55), puff = 0.72 + 0.28 * Math.sin(t * 2.1) + 0.06 * Math.sin(t * 9.7);
  const { p, k } = cigarAt(t, T), gone = t > T.takes + 0.42, heat = lit * (puff + 1.5 * flare) * (gone ? 0 : 1);
  const slide = smooth((t - T.tray + 0.25) / 0.75) * (1 - smooth((t - T.kept - 0.35) / 0.7)), ax = lerp(2.3, 0.02, slide), push = smooth((t - T.kept - 0.3) / 2.6);
  const inTray = t > T.tray - 0.4 && t < T.kept + 1.2, tail = Array.from({ length: 7 }, (_, i) => cigarAt(t - i * 0.022, T).p);
  const smoke: Puffy[] = lit <= 0 ? [] : Array.from({ length: 46 }, (_, i) => {
    const life = 3.4, q = ((t * 1 + (i * life) / 46) % life) / life, born = t - q * life, on = born > T.lit ? 1 : 0, b = cigarAt(born, T).p, away = born > T.takes ? 0 : 1;
    return { p: [b[0] - 0.42 + 0.17 * Math.sin(q * 5 + i * 0.4 + t * 0.5) * q * 1.6, b[1] + 0.05 + q * 1.75, b[2] + 0.42 + 0.1 * Math.cos(i)] as V3, r: 0.03 + 0.17 * q, a: 0.13 * on * away * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.05)) };
  });
  const tip: V3 = [p[0] - 0.42, p[1] + 0.03, p[2] + 0.42];
  return (
    <>
      <Dark c={[lerp(-0.12, -0.34, push), lerp(0.02, 0.72, push), 0.2]} h={lerp(2.9, 1.7, push)} pitch={0.16} light={inTray ? 3.2 * Math.max(slide, 0.02) : 0.02} amb={0.1 + 0.55 * slide} dir={[2.6, 4.4, 1.6]} at={[0, 0, 0]}>
        {inTray ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.98, 0]} receiveShadow material={tableMat()}><planeGeometry args={[7, 5]} /></mesh> : null}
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
  const m = new THREE.MeshStandardMaterial({ map: TEX.hemingway, roughness: 0.55, envMapIntensity: 0.25 });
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
  const u = t - T.shy.start; dev.value = clamp01((u - 0.3) / Math.max(1.4, T.shyest - T.shy.start - 0.7));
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
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} receiveShadow material={paperMat()}><planeGeometry args={[1.12, 1.409]} /></mesh>
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={keep("bath", () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.13, roughness: 0.08, metalness: 0, bumpMap: ripple(), bumpScale: 9, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2, depthWrite: false }))}><planeGeometry args={[1.48, 1.82]} /></mesh>
        </group>
      </Dark>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(70% 46% at 46% 36%, rgba(255,40,20,0.16), rgba(120,0,0,0.10) 60%, rgba(10,0,0,0.55) 100%)" }} /><Veil k={0.75} />
    </>
  );
};

// ---- the portrait, Karsh, and faces that show for a moment
const Shown: Shot = ({ t, T }) => { const u = t - T.takes - 1.15; return <Pic n="lion" look={mixLook({ x: 1080, y: 860, k: 0.86, sy: 780 }, { ...FACE, y: 720, k: 1.32, sy: 740 }, smooth(u / 2.4))} edge={90}><Veil /></Pic>; };
const FACES: [keyof typeof SIZE, Look][] = [["hemingway", { x: 850, y: 830, k: 1.12, sy: 720 }], ["keller", { x: 790, y: 700, k: 1.3, sy: 720 }], ["casals_face", { x: 760, y: 850, k: 1.25, sy: 740 }], ["castro_eyes", { x: 709, y: 700, k: 0.98, sy: 720 }]];
const Mask: Shot = ({ t, T }) => {
  const step = (T.hunt - T.falls - 0.35) / FACES.length, i = Math.floor((t - T.falls - 0.2) / step);
  if (i >= 0 && i < FACES.length) { const v = t - T.falls - 0.2 - i * step, [n, l] = FACES[i]; return <Pic n={n} look={{ ...l, k: l.k * (1 + 0.05 * v / step) }} lamp={smooth(v / 0.07) * (1 - 0.94 * smooth((v - step * 0.45) / (step * 0.5)))} edge={90}><Veil /></Pic>; }
  const u = t - T.mas.start, late = t >= T.hunt - 0.2, w = smooth((t - T.hunt + 0.1) / 1.5), on = clamp01(0.75 * smooth((u - 0.3) / 0.12) - 0.4 * clamp01(1 - Math.abs(u - 0.55) / 0.08) + 0.25 * smooth((u - 0.95) / 0.14));
  return <Pic n="karsh1938" look={late ? mixLook({ x: 480, y: 1420, k: 1.25, sy: 760 }, { x: 357, y: 1592, k: 2.3, sy: 700 }, w) : mixLook({ x: 640, y: 1150, k: 0.98, sy: 860 }, { x: 665, y: 1240, k: 1.1, sy: 810 }, smooth(u / 4))} lamp={late ? 1 : on} edge={late ? 170 : 260}><Veil /></Pic>;
};
const Slow: Shot = ({ t, T }) => { const u = clamp01((t - T.slo.start) / (T.bar.start - T.slo.start)); return <Pic n="negative" look={mixLook({ x: 700, y: 470, k: 1.3, sy: 640 }, { x: 900, y: 760, k: 1.06, sy: 720 }, smooth(u))} edge={80}><Veil /></Pic>; };

// ---- the evening before: his drink, in the dark
const GLASS: [number, number][] = [[0, 0.02], [0.42, 0.02], [0.44, 0.04], [0.3, 0.06], [0.06, 0.1], [0.045, 0.2], [0.045, 0.62], [0.08, 0.72], [0.4, 0.84], [0.66, 1.02], [0.74, 1.2], [0.72, 1.2], [0.63, 1.03], [0.38, 0.87], [0.05, 0.78], [0, 0.77]];
const Glass: Shot = ({ t, T }) => {
  const u = t - T.bar.start, on = smooth(u / 0.9), turn = 0.5 * u, near = smooth((t - T.taste + 0.4) / 2.6);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, filter: "grayscale(0.8) contrast(1.15)" }}><Dark c={[0, lerp(0.56, 0.86, near), 0]} h={lerp(2.3, 1.7, near)} pitch={lerp(0.16, 0.3, near)} yaw={0.12 * Math.sin(u * 0.25)} light={2.6 * on} amb={0.55 * on} dir={[3.6, 4.6, -2.4]} color="#FFE9C4" at={[0, 0.5, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={tableMat()}><planeGeometry args={[7, 5]} /></mesh>
        <group rotation={[0, turn, 0]}>
          <Lathe at={[0, 0, 0]} name="coupe" pts={GLASS} mat={clay("#DDE6EE", { rough: 0.04, coat: 1, env: 1.9, opacity: 0.32 })} />
          <Lathe at={[0, 0, 0]} name="daiquiri" pts={[[0, 0.79], [0.05, 0.795], [0.37, 0.885], [0.61, 1.045], [0.665, 1.12], [0.6, 1.125], [0, 1.125]]} mat={clay("#A9AE98", { rough: 0.18, coat: 1, env: 0.9, opacity: 0.86 })} />
          <group position={[0.68, 1.2, 0.12]} rotation={[0.1, 0.4, 0.25]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#5E8F2E", { rough: 0.5 })} castShadow><cylinderGeometry args={[0.2, 0.2, 0.045, 40]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#D9E8A6", { rough: 0.4, coat: 0.5 })}><cylinderGeometry args={[0.172, 0.172, 0.05, 40]} /></mesh></group>
        </group>
        <Soft pts={dust(t, 40, 0.35)} color="#FFE9C4" />
      </Dark></div>
      <Veil k={0.8} />
      <Note on={ramp(t, T.bar.start + 0.7, 0.3)} y={232}>Հավանա, 1957</Note>
    </>
  );
};
// nine in the morning: the two of them, really there; the camera goes to whoever speaks
const Morning: Shot = ({ t, T }) => {
  const W0: Look = { x: 850, y: 900, k: 0.96, sy: 800 }, HEM: Look = { x: 590, y: 640, k: 1.85, sy: 700 }, KAR: Look = { x: 1130, y: 900, k: 2.0, sy: 700 };
  const a = smooth((t - T.asks + 0.1) / 0.9), b = smooth((t - T.ready + 0.15) / 0.7), c = smooth((t - T.god + 0.1) / 0.5);
  return <Pic n="both" look={mixLook(mixLook(mixLook(W0, HEM, a), KAR, b), { ...HEM, k: 2.15 }, c)} edge={70} tone="contrast(1.08) brightness(0.92)"><Veil /></Pic>;
};
const Shyest: Shot = ({ t, T }) => { const u = t - T.shyest; return <Pic n="hemingway" look={mixLook({ x: 830, y: 900, k: 0.94, sy: 800 }, { x: 850, y: 810, k: 1.3, sy: 730 }, smooth(u / 3))} edge={80}><Veil /></Pic>; };

// ---- Havana: the telephone that has to be tried every hour
const HOLES = Array.from({ length: 10 }, (_, i) => 0.5 + (i * 5.1) / 9);
const Phone: Shot = ({ t, T }) => {
  const u = t - T.wai.start, on = smooth(u / 0.6), q = (u % 1.5) / 1.5, dial = -2.1 * (q < 0.45 ? smooth(q / 0.45) : 1 - smooth((q - 0.45) / 0.5)), BLACK = clay("#15161A", { rough: 0.16, coat: 1, env: 1.0 });
  return (
    <>
      <Dark c={[0, 0.42, 0]} h={lerp(1.95, 1.5, smooth(u / 5))} pitch={0.38} yaw={-0.34 + 0.05 * u} light={3.2 * on} amb={0.5 * on} dir={[-3.4, 4.8, 1.6]} at={[0, 0.3, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={tableMat()}><planeGeometry args={[7, 5]} /></mesh>
        <RBox at={[0, 0.1, 0]} size={[1.24, 0.2, 1.0]} r={0.08} mat={BLACK} />
        <RBox at={[0, 0.3, -0.12]} size={[1.0, 0.34, 0.66]} r={0.12} rot={[-0.12, 0, 0]} mat={BLACK} />
        <group position={[0, 0.34, 0.28]} rotation={[-0.72, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={BLACK} castShadow><cylinderGeometry args={[0.38, 0.42, 0.1, 60]} /></mesh>
          <mesh position={[0, 0, 0.052]} material={clay("#E9E6DC", { rough: 0.5 })}><circleGeometry args={[0.345, 60]} /></mesh>
          <group rotation={[0, 0, dial]} position={[0, 0, 0.075]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#C6CBD2", { rough: 0.22, env: 1.3 })} castShadow><cylinderGeometry args={[0.33, 0.33, 0.022, 60]} /></mesh>
            {HOLES.map((a, i) => <mesh key={i} position={[0.245 * Math.cos(a), 0.245 * Math.sin(a), 0.0125]} material={clay("#0C0D10", { rough: 0.8 })}><circleGeometry args={[0.045, 24]} /></mesh>)}
            <mesh position={[0, 0, 0.0135]} material={clay("#F1EEE4", { rough: 0.6 })}><circleGeometry args={[0.12, 40]} /></mesh>
          </group>
        </group>
        {[-0.34, 0.34].map((x) => <RBox key={x} at={[x, 0.53, -0.16]} size={[0.16, 0.16, 0.34]} r={0.05} mat={BLACK} />)}
        <Seg a={[-0.52, 0.72, -0.16]} b={[0.52, 0.72, -0.16]} r={0.075} mat={BLACK} />
        {[-0.62, 0.62].map((x) => <group key={x} position={[x, 0.63, -0.14]}><Lathe at={[0, 0, 0]} name="earpiece" pts={[[0, -0.1], [0.17, -0.1], [0.19, -0.05], [0.13, 0.06], [0.07, 0.12], [0, 0.13]]} mat={BLACK} /></group>)}
        <Soft pts={dust(t, 40, 0.35)} color="#DCE4F4" />
      </Dark>
      <Veil k={0.8} />
      <Note on={ramp(t, T.wai.start + 0.5, 0.3)} y={232}>Հավանա, 1971</Note>
    </>
  );
};
const Castro: Shot = ({ t, T }) => { const u = clamp01((t - T.hou.start) / (T.bac.start - T.hou.start)); return <Pic n="castro" look={mixLook({ x: 1270, y: 900, k: 0.96, sy: 800 }, { x: 1280, y: 760, k: 1.2, sy: 760 }, smooth(u))} edge={70}><Veil /></Pic>; };
const CastroEyes: Shot = ({ t, T }) => { const u = t - T.act.start, c = smooth((t - T.cannot + 0.2) / 3); return <Pic n="castro_eyes" look={mixLook({ x: 709, y: 800, k: 0.92, sy: 770 }, { x: 709, y: 660, k: 1.4, sy: 700 }, 0.25 * smooth(u / 4) + 0.75 * c)} edge={70}><Veil /></Pic>; };

// ---- Casals: the music first, then the back, then the whole bare room
const Bach: Shot = ({ t, T }) => {
  if (t < T.moved - 0.05) { const u = clamp01((t - T.bac.start) / (T.moved - T.bac.start)); return <Pic n="casals_play" look={mixLook({ x: 560, y: 1050, k: 1.12, sy: 780 }, { x: 860, y: 640, k: 1.2, sy: 720 }, smooth(u))} edge={80}><Veil /></Pic>; }
  const u = clamp01((t - T.moved) / (T.bck.start - T.moved));
  return <Pic n="casals_face" look={mixLook({ x: 800, y: 900, k: 1.05, sy: 780 }, { x: 740, y: 800, k: 1.4, sy: 720 }, smooth(u))} lamp={1 - 0.45 * smooth((t - T.forgot + 0.2) / 1.2)} edge={80}><Veil /></Pic>;
};
const ROOM: Look = { x: 791, y: 1000, k: 1.0, sy: 850 };
const Back: Shot = ({ t, T }) => { const u = t - T.bck.start, w = smooth((u - 0.6) / (T.mus.start - T.bck.start - 1.4)); return <Pic n="casals_back" look={mixLook({ x: 770, y: 1090, k: 2.5, sy: 700 }, ROOM, w)} tone="contrast(1.1) brightness(1.22)"><Veil k={1 - 0.35 * w} /></Pic>; };

// ---- the museum: the picture on a dark wall, the old man from behind, as Casals is
const oldMan = () => keep("oldman", () => {
  const c = document.createElement("canvas"); c.width = 700; c.height = 1300; const g = c.getContext("2d") as CanvasRenderingContext2D; g.filter = "blur(3px)";
  const paint = (dx: number, col: string) => {
    g.save(); g.translate(dx, 0); g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round";
    g.beginPath(); g.ellipse(372, 214, 62, 84, 0.08, 0, 7); g.fill(); g.beginPath(); g.ellipse(306, 224, 11, 22, -0.1, 0, 7); g.ellipse(436, 220, 11, 22, 0.1, 0, 7); g.fill(); // the head, the ears
    g.beginPath(); g.ellipse(370, 158, 112, 19, 0.05, 0, 7); g.fill(); g.beginPath(); g.moveTo(300, 156); g.quadraticCurveTo(300, 78, 338, 74); g.quadraticCurveTo(368, 88, 402, 74); g.quadraticCurveTo(440, 80, 442, 160); g.closePath(); g.fill(); // the hat
    g.beginPath(); g.moveTo(334, 282); g.quadraticCurveTo(322, 326, 262, 350); g.quadraticCurveTo(186, 376, 166, 470); g.quadraticCurveTo(150, 600, 158, 760); g.lineTo(196, 780); g.quadraticCurveTo(204, 900, 196, 1300); g.lineTo(540, 1300); g.quadraticCurveTo(546, 930, 540, 800); g.lineTo(572, 760); g.quadraticCurveTo(584, 580, 566, 462); g.quadraticCurveTo(544, 372, 470, 346); g.quadraticCurveTo(414, 324, 410, 280); g.closePath(); g.fill(); // the coat, the arms along it
    g.beginPath(); g.ellipse(176, 800, 24, 34, 0.1, 0, 7); g.fill(); g.lineWidth = 15; g.beginPath(); g.moveTo(168, 800); g.lineTo(130, 1300); g.stroke(); // the hand on the stick
    g.restore();
  };
  paint(5, "rgba(150,158,172,0.55)"); paint(-5, "rgba(150,158,172,0.4)"); paint(0, "#0B0C10");
  return new THREE.CanvasTexture(c);
});
const wall = () => keep("museumwall", () => {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d") as CanvasRenderingContext2D; g.fillStyle = "#3A3E45"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd(`w${i}`) > 0.5 ? "90,95,104" : "24,26,30"},${rnd(`wa${i}`, 0.02, 0.09)})`; g.beginPath(); g.ellipse(rnd(`wx${i}`, 0, 1024), rnd(`wy${i}`, 0, 1024), rnd(`wr${i}`, 2, 22), rnd(`ws${i}`, 1, 9), rnd(`wt${i}`, 0, 3), 0, 7); g.fill(); }
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: x, roughness: 0.95, envMapIntensity: 0.25 });
});
const Museum: Shot = ({ t, T }) => {
  const u = t - T.mus.start, go = smooth((t - T.lis.start - 0.2) / 3.4), PW = 1.0, PH = (PW * 2000) / 1583;
  // he comes again and again: three times the light goes down and up, and he stands a little differently
  const L = T.asked - 0.5 - T.old, day = clamp01((t - T.old) / L) * 3, n = Math.min(2, Math.floor(day)), f = day - n, here = t < T.old ? 0 : n === 2 ? smooth(f / 0.35) : smooth(f / 0.3) * (1 - smooth((f - 0.72) / 0.26)), x = [-0.5, 0.5, -0.46][n];
  return (
    <>
      <Dark c={[lerp(0, -0.03, go), lerp(-0.04, -0.16, go), 0]} h={lerp(lerp(2.45, 2.15, smooth(u / 7)), 0.78, go)} pitch={0} yaw={0.1 * (1 - go) * Math.cos(u * 0.25)} light={2.2 + 0.3 * here} amb={0.32} dir={[0.4, 3.2, 3.0]} at={[0, 0, 0]} area={2.6}>
        <mesh position={[0, 0, -0.06]} receiveShadow material={wall()}><planeGeometry args={[9, 7]} /></mesh>
        <RBox at={[0, 0, -0.02]} size={[PW + 0.3, PH + 0.34, 0.06]} r={0.01} mat={clay("#0E0F12", { rough: 0.35, coat: 0.6 })} />
        <mesh position={[0, 0, 0.012]} material={clay("#ECE8DF", { rough: 0.9 })}><planeGeometry args={[PW + 0.22, PH + 0.26]} /></mesh>
        <mesh position={[0, 0, 0.016]} material={keep("hung", () => new THREE.MeshStandardMaterial({ map: TEX.casals_back, roughness: 0.6, envMapIntensity: 0.3, emissiveMap: TEX.casals_back, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35 }))}><planeGeometry args={[PW, PH]} /></mesh>
        <mesh position={[x - 0.5 * go, -0.62 - 0.3 * go, 1.1 + 0.4 * go]} scale={[x > 0 ? -1 : 1, 1, 1]}><planeGeometry args={[1.02, 1.9]} /><meshBasicMaterial map={oldMan()} side={THREE.DoubleSide} transparent opacity={here * (1 - smooth((go - 0.25) / 0.4))} depthWrite={false} /></mesh>
      </Dark>
      <Veil k={0.85 - 0.3 * go} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, bottom: 0, opacity: smooth((go - 0.35) / 0.5), background: "linear-gradient(180deg, rgba(7,8,11,0) 0px, rgba(7,8,11,0.97) 170px, #07080B 220px)" }} />
    </>
  );
};

const plan = (T: Tm): [number, Shot][] => [[-1, Lion], [T.mas.start - 0.05, Mask], [T.cig.start - 0.05, Cigar], [T.takes + 1.15, Shown], [T.slo.start - 0.05, Slow], [T.bar.start - 0.05, Glass], [T.nin.start - 0.05, Morning], [T.shy.start - 0.05, Tray], [T.shyest - 0.04, Shyest], [T.wai.start - 0.05, Phone], [T.act.start - 0.05, CastroEyes], [T.hou.start - 0.05, Castro], [T.bac.start - 0.05, Bach], [T.bck.start - 0.05, Back], [T.mus.start - 0.05, Museum]];
const HARD: Shot[] = [Shown, Shyest]; // cuts without a dip: a flash, the white lamp
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), cuts: [number, Shot][] = [...plan(T), [T.end + 0.25, Lion]];
  const n = cuts.filter(([c], i) => i === 0 || t >= c).length - 1, Sh = cuts[n][1], back = n === cuts.length - 1;
  const dip = Math.max(0, ...cuts.slice(1).map(([c, X]) => (HARD.includes(X) ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.18))));
  const burst = (at: number, k: number) => (t >= at ? k * Math.exp(-(t - at) * 6.5) : 0), flash = Math.max(burst(T.takes + 1.15, 1), burst(T.shyest - 0.04, 0.75), burst(T.hunt + 1.0, 0.35));
  const title = back ? ramp(t, T.end + 0.35, 0.4) : 1 - ramp(t, T.mas.start - 0.7, 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, background: NIGHT }}>
      <Sh key={back ? "back" : n} t={back ? 0 : t} T={T} />
      <Grain t={t} />
      <div style={{ position: "absolute", inset: 0, background: NIGHT, opacity: clamp01(dip) }} />
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: clamp01(flash) }} />
      <Words on={title} lines={["Ո՞վ վերցրեց", "Չերչիլի սիգարը"]} />
    </div>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "swish" }, { t: T.mas.start + 0.3, name: "click" }, { t: T.hunt + 1.0, name: "click" }, { t: T.tray - 0.2, name: "swish" }, { t: T.kept + 0.4, name: "swish" }, { t: T.takes, name: "whoosh" }, { t: T.takes + 1.15, name: "click" }, { t: T.bar.start + 0.2, name: "ding" }, { t: T.ready, name: "pop" }, { t: T.shyest, name: "click" }, { t: T.wai.start + 0.4, name: "tick" }, { t: T.wai.start + 1.9, name: "tick" }, { t: T.act.start, name: "swish" }, { t: T.bck.start, name: "click" }, { t: T.old, name: "swish" }];
};
export const KARSH: StudioDef = { id: "Karsh3D", short: "karsh_portrait", page: [NIGHT, NIGHT], raw: RAW, Scene, cues, ownTitle: ["hook"] };
