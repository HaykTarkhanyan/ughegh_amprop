// stone_symphony: the basalt columns of Garni, «Քարերի սիմֆոնիա» (03_shorts/stone_symphony: script, FACTS.md). 3D studio (DECISIONS #77).
// Two real photographs (credits in assets/credits.json) carry the hook, the count and the cross-bands; the cells drawn on them are traced by hand from the photo (count_sides.json).
// Everything about how the rock cracked is a drawing: a slab cut into cells that get more even with depth (Lloyd's steps), shrinkage drawn much too large and said so.
// Colours: yellow = the ruler, "somebody made it", orange = heat and the crack at work; in the count blue = 6 sides, pink = 5, yellow = 7.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/stone_symphony.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, Lathe, RBox, Seg, Studio, Tag, Toy, W, H, clay, fade, screenOf, shotAt } from "./studio";
import { Soft, keep, rnd, smooth, vapour } from "./parts/air";
import { BASALT, cells, disc, hexagon, inside, middle, prism, rock, shrunk, voronoi } from "./parts/cells";
import type { P2, Poly } from "./parts/cells";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Num } from "./parts/labels";
import { BX, Built, build, hexMix, painted } from "./parts/merge";
import { Photo, onPhoto } from "./parts/photo";
import type { Look2 } from "./parts/photo";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  ruler: S.at("hook", "քանոնով"), none: S.at("hook", "ոչ"), crack: S.at("hook", "Սա"),
  flo: S.beat("flow"), lava: S.at("flow", "լավա"), m60: S.at("flow", "60"), h20: S.at("flow", "20"), web: S.at("flow", "Որոշ"), mil: S.at("flow", "միլիոնավոր"), but1: S.at("flow", "Բայց"), dated: S.at("flow", "չափել"), young: S.at("flow", "շատ"),
  shr: S.beat("shrink"), hard: S.at("shrink", "պնդացավ"), cool: S.at("shrink", "սառչելիս"), giant: S.at("shrink", "Հսկա"), point: S.at("shrink", "փոքրանալ"), splits: S.at("shrink", "ճաքում"),
  six: S.beat("six"), three: S.at("six", "երեքով"), eases: S.at("six", "թուլանում"), equal: S.at("six", "հավասար"), such: S.at("six", "Այդպիսի"), hex: S.at("six", "վեցանկյուն"),
  cou: S.beat("count"), your: S.at("count", "Հաշվի"),
  ans: S.beat("answer"), this20: S.at("answer", "Այս"), n13: S.at("answer", "13-ը"), n4: S.at("answer", "4-ը"), n3: S.at("answer", "3-ը"),
  ste: S.beat("steps"), step: S.at("steps", "քայլ", 0), messy: S.at("steps", "Սկզբում"), every: S.at("steps", "ամեն"), m12: S.at("steps", "1-2"), other: S.at("steps", "Ուրիշ"),
  lin: S.beat("lines"), cross: S.at("lines", "լայնակի"), bit: S.at("lines", "մի"),
  sta: S.beat("starch"), corn: S.at("starch", "Եգիպտացորենի"), same: S.at("starch", "նույն"), glass: S.at("starch", "բաժակի"), dry: S.at("starch", "չորանա", 0), lamp: S.at("starch", "վառ"), week: S.at("starch", "մինչև"), brk: S.at("starch", "կոտրիր"), thin: S.at("starch", "սյունիկներ"), why: S.at("starch", "Օսլան"), stone: S.at("starch", "քարը"),
  riv: S.beat("river"), azat: S.at("river", "Ազատ"), half: S.at("river", "կես"), now: S.beat("inside").start,
  clo: S.beat("closing"), up: S.at("closing", "վեր"), sides: S.at("closing", "հաշվիր"), rul2: S.at("closing", "քանոնը"), crk: S.at("closing", "Ճաքերն"),
  hookEnd: S.at("hook", "Սա") + 0.1, last: S.at("closing", "Դրանք") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const YEL = "#FFD43B", ORA = "#FF7A1A", BLU = "#4C8DF0", PIN = "#F0609A", RED = "#D7263D", SKY = "#BFD6DF", EARTH = "#9A8163", DRAWN = "նկարազարդում";
const WALL = { src: "stone_symphony/garni_wall.jpg", w: 1456, h: 2193 }, COLS = { src: "stone_symphony/garni_columns.jpg", w: 2500, h: 2480 };
const pts = (p: Poly) => p.map((q) => q.join(",")).join(" ");
const Drawn: React.FC<{ on?: number; x?: number; y?: number; children?: React.ReactNode }> = ({ on = 1, x = 540, y = 236, children = DRAWN }) => <Tag x={x} y={y} on={on} size={40} bg="#FFF7EE">{children}</Tag>;

// lava with a broken crust, drawn once; it gives its own light, so its colours stay as drawn
const lavaMat = (drift = 0) => { const m = keep(`lavamat${drift}`, () => { const c = document.createElement("canvas"); c.width = c.height = 768; const g = c.getContext("2d") as CanvasRenderingContext2D, to = (q: P2): P2 => [(q[0] + 1) * 384, (q[1] + 1) * 384], fill = (p: Poly, col: string) => { g.fillStyle = col; g.beginPath(); const m = (i: number): P2 => { const a = p[i % p.length], b = p[(i + 1) % p.length]; return to([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }; g.moveTo(...m(p.length - 1)); p.forEach((q, i) => g.quadraticCurveTo(...to(q), ...m(i))); g.closePath(); g.fill(); };
  g.fillStyle = "#FFC23C"; g.fillRect(0, 0, 768, 768); cells("lavaskin", 70, 2, 2, 1).forEach((p, i) => { fill(shrunk(p, 1.12), "#FF8A1E"); fill(shrunk(p, 1.0), "#E8500F"); const k = rnd(`lk${i}`, 0.35, 0.86); fill(shrunk(p, k), "#8E2A12"); fill(shrunk(p, k - 0.14), "#5A2016"); });
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.MirroredRepeatWrapping; x.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }); return m; };
const drifting = (key: number, x: number, y: number) => { const m = lavaMat(key); m.map?.offset.set(x, y); return m; };
const EMBER = clay("#7A2C16", { emissive: "#A83208", glow: 0.35, rough: 0.95 });
const warm = (k: number) => { const q = Math.round(clamp01(k) * 10) / 10; return painted(0.88, { tint: hexMix("#ffffff", "#FFA050", q), emissive: "#A03C00", glow: q * 0.55 }); };
const Wood: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, -0.1, 11.5]} size={[16, 0.2, 30]} r={0.02} mat={clay(c, { rough: 0.8 })} />;

// ---------------------------------------------------------------- the traced cells (count_sides.json), the first is the one the viewer counts
const TRACED: Poly[] = [[[813,1121],[938,1022],[1045,1024],[1122,1116],[1074,1312],[998,1341],[811,1271]],[[757,470],[872,383],[1030,492],[1016,618],[840,650]],[[1030,492],[1105,449],[1262,510],[1298,618],[1228,728],[1090,720],[1016,618]],[[1262,510],[1335,372],[1455,418],[1502,480],[1465,628],[1300,618]],[[1582,510],[1745,522],[1778,685],[1735,745],[1585,752],[1525,660]],[[1760,530],[1835,435],[1953,457],[1988,628],[1918,700],[1778,687]],[[465,755],[568,731],[698,798],[672,992],[600,1021],[466,991]],[[803,765],[828,712],[975,702],[1086,803],[1017,957],[905,930]],[[1135,785],[1290,787],[1335,935],[1283,1076],[1113,1086],[1050,988]],[[1290,783],[1350,674],[1525,675],[1587,757],[1553,930],[1485,965],[1338,935]],[[1605,786],[1768,780],[1808,960],[1752,1000],[1580,955]],[[1772,775],[1810,745],[1955,740],[1998,895],[1945,985],[1812,962]],[[1330,1140],[1405,1030],[1555,1040],[1592,1262],[1450,1345],[1378,1322]],[[1570,1048],[1643,1012],[1805,1060],[1803,1238],[1700,1295],[1592,1262]],[[1138,1146],[1330,1142],[1380,1355],[1246,1440],[1092,1345]],[[1728,1330],[1812,1278],[1985,1352],[1988,1478],[1845,1533],[1741,1482]],[[587,1090],[668,1063],[811,1121],[811,1273],[725,1321],[565,1272]],[[405,1075],[463,1038],[586,1073],[568,1235],[425,1200]],[[362,572],[435,466],[597,552],[582,678],[490,705],[415,668]],[[1105,28],[1213,22],[1290,160],[1232,243],[1140,228],[1088,85]]];
// cross-bands on the side of one column, traced from the same photo
const BANDS: Poly[] = [[[1665,1642],[1705,1607],[1740,1577],[1782,1533]],[[1725,1628],[1760,1600],[1810,1556]],[[1730,1662],[1760,1635],[1795,1607],[1824,1581]],[[1720,1740],[1760,1710],[1790,1688],[1815,1671],[1840,1652],[1860,1640]],[[1745,1742],[1775,1722],[1795,1707],[1820,1690],[1847,1675]],[[1752,1762],[1777,1742],[1810,1715],[1832,1702]]];

// ---------------------------------------------------------------- the hook: the wall, the ruler that nobody used, the cracks
const Hook: Shot = ({ t, T }) => {
  const k = lerp(0.885, 1.0, smooth(t / 5.2)), l: Look2 = { x: 728 - 26 * smooth(t / 5), y: lerp(1086, 1010, smooth(t / 5.2)), k, sy: 960 }, on = smooth((t - T.ruler + 0.15) / 0.45), no = ramp(t, T.none, 0.3);
  return (
    <Photo {...WALL} look={l} over={<div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 400, background: "linear-gradient(180deg, #A5CFFF 72%, rgba(165,207,255,0))" }} />}>
      <g transform={`translate(${lerp(1500, 712, on)} 975) rotate(-90)`} opacity={on > 0 ? 1 : 0}>
        <rect x={-330} y={-48} width={640} height={96} rx={10} fill={YEL} stroke="#2E2933" strokeWidth={7} />
        {Array.from({ length: 31 }, (_, i) => <line key={i} x1={-310 + i * 20} y1={-48} x2={-310 + i * 20} y2={i % 5 ? -24 : -6} stroke="#2E2933" strokeWidth={i % 5 ? 4 : 6} />)}
      </g>
      {[[-1, -1, 1, 1], [1, -1, -1, 1]].map(([a, b, c, d], i) => { const u = clamp01(no * 2 - i), X = 712, Y = 975, s = 180; return u <= 0 ? null : <line key={i} x1={X + a * s} y1={Y + b * s} x2={X + lerp(a, c, u) * s} y2={Y + lerp(b, d, u) * s} stroke={RED} strokeWidth={40} strokeLinecap="round" />; })}
    </Photo>
  );
};
const Cracks: Shot = ({ t, T }) => {
  const u = t - T.crack;
  return (
    <Photo {...COLS} look={{ x: 1180, y: lerp(985, 930, smooth(u / 1.6)), k: lerp(0.84, 0.92, smooth(u / 1.6)), sy: 800 }} dim={0.16}>
      {TRACED.map((p, i) => <polygon key={i} points={pts(p)} fill={ORA} fillOpacity={0.1 * clamp01((u - 0.12 - i * 0.025) * 3)} stroke={ORA} strokeWidth={13} strokeLinejoin="round" pathLength={1} strokeDasharray={`${clamp01((u - 0.1 - i * 0.025) / 0.45)} 1`} />)}
    </Photo>
  );
};

// ---------------------------------------------------------------- the lava, 1 unit = 20 m; then its age against the "millions"
const slopes = () => build("gorge", () => {
  const side = (s: number) => { const sh = new THREE.Shape(); sh.moveTo(s * 1.75, 0); sh.lineTo(s * 1.95, 3.35); sh.lineTo(s * 2.5, 3.9); sh.lineTo(s * 7, 4.3); sh.lineTo(s * 7, -12); sh.lineTo(s * 1.75, -12); return new THREE.ExtrudeGeometry(sh, { depth: 7, bevelEnabled: false }); };
  return [{ g: side(-1), c: "#8C7A5C", at: [0, 0, -5.4] as V3 }, { g: side(1), c: "#8C7A5C", at: [0, 0, -5.4] as V3 }, { g: BX(3.7, 0.3, 7), c: "#7B9160", at: [0, -0.15, -1.9] as V3 }, { g: BX(3.66, 12, 6.9), c: "#7E684E", at: [0, -6.25, -1.9] as V3 }, ...Array.from({ length: 46 }, (_, i) => { const s = i % 2 ? 1 : -1, x = rnd(`tx${i}`, 2.7, 6), h = rnd(`th${i}`, 0.22, 0.4); return { g: new THREE.ConeGeometry(0.13, h, 7), c: i % 3 ? "#5F7F4A" : "#769256", at: [s * x, 3.9 + ((x - 2.5) / 4.5) * 0.4 + h / 2, rnd(`tz${i}`, -5, 1.4)] as V3 }; })];
});
const tower = () => build("tower20", () => [{ g: BX(0.86, 3, 0.7), c: "#EFE6DA", at: [0, 1.5, 0] as V3 }, ...Array.from({ length: 20 }, (_, i) => [0, 1, 2, 3].map((j) => ({ g: BX(0.13, 0.085, 0.02), c: rnd(`tw${i}${j}`) > 0.4 ? "#5D87A8" : "#F2C230", at: [-0.3 + j * 0.2, 0.09 + i * 0.15, 0.352] as V3 }))).flat(), { g: BX(0.94, 0.06, 0.78), c: "#C06A45", at: [0, 3.03, 0] as V3 }]);
const Flow: Shot = ({ t, T }) => {
  const u = t - T.flo.start, V = shotAt(t, [{ at: 0, c: [0, 1.5, 0.4], h: 5.3, yaw: 0.34, pitch: 0.3 }, { at: T.flo.start, dur: 7, c: [0, 1.7, 0.6], h: 4.7, yaw: 0.22, pitch: 0.2 }]);
  const run = smooth((u - 0.7) / 3.6), front = lerp(-5.6, 0.55, run), len = front + 5.6, b = pop(t, T.h20 - 0.1), br = ramp(t, T.m60 - 0.1, 0.5), z = 0.95;
  const hot = drifting(1, 0, -t * 0.03), fill = smooth((u - 1.1) / (T.m60 - 0.3 - T.flo.start - 1.1)), rise = lerp(0.24, 1, fill); // it runs in low, then fills the gorge
  return (
    <>
      <Studio view={V} at={[0, 1.4, 0]} area={5} floor={false} bg={SKY} ambient={0.62} shade={0.88}>
        <Built g={slopes()} />
        {len > 0.05 ? <group scale={[1, rise, 1]}><RBox at={[0, 1.38, -5.6 + len / 2]} size={[3.66, 2.96, len]} r={0.4} mat={hot} shadow={false} /></group> : null}
        <Soft pts={vapour(t, 16, "lv", [0, 2.9 * rise, front - 1.6], [3, 0.1, 3], 1.5, 0.5, 0.5 * run, 0.3)} color="#E9D9CB" />
        {b > 0.02 ? <group position={[0.72, 0, z + 0.3]} scale={[1, Math.max(0.01, b), 1]}><Built g={tower()} /></group> : null}
        {br > 0.02 ? <><Seg a={[-1.0, 0.03, z]} b={[-1.0, 0.03 + 2.9 * br, z]} r={0.04} mat={clay("#FFFFFF")} />{[0.03, 2.93].map((y, i) => i && br < 0.95 ? null : <Seg key={i} a={[-1.2, y, z]} b={[-0.8, y, z]} r={0.04} mat={clay("#FFFFFF")} />)}</> : null}
      </Studio>
      <Tag p={[-1.0, 1.5, z]} view={V} on={pop(t, T.m60 + 0.1)} size={62} bg={YEL}>60 մ</Tag>
      <Tag p={[0.72, 3.5, z + 0.3]} view={V} on={ramp(t, T.h20 + 0.4, 0.3)} size={44}>20 × 3 մ</Tag>
      <Drawn>վերակազմություն</Drawn>
    </>
  );
};
const Age: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 3.0, yaw: -0.1, pitch: 0.26 }, { at: T.web, dur: 7, c: [0, 0.95, 0], h: 2.8, yaw: 0.05, pitch: 0.22 }]);
  const a = smooth((t - T.web + 0.4) / 1.3), b = smooth((t - T.dated) / 0.8), cut = ramp(t, T.dated + 0.1, 0.4), x0 = -1.1, mln = 1.75, s = screenOf([0.12, 1.98, 0], V);
  return (
    <>
      <Studio view={V} at={[0, 0.5, 0]} area={3} floor={false} bg="#C9D9D6" ambient={0.62} shade={0.88}>
        <Wood c="#A98C6C" />
        <RBox at={[x0 - 0.05, 0.9, -0.1]} size={[0.07, 1.8, 0.6]} r={0.02} mat={clay("#4A4250")} />
        {a > 0.01 ? <RBox at={[x0 + 2.6 * a, 1.36, -0.1]} size={[5.2 * a, 0.5, 0.5]} r={0.05} mat={clay(hexMix("#8E80C4", "#B8B2BF", cut), { rough: 0.7 })} /> : null}
        {b > 0.01 ? <RBox at={[x0 + (0.1277 * mln * b) / 2, 0.62, -0.1]} size={[0.1277 * mln * b, 0.5, 0.5]} r={0.05} mat={clay(ORA, { rough: 0.5, emissive: ORA, glow: 0.2 })} /> : null}
        {a > 0.5 ? <Seg a={[x0 + mln, 0.02, 0.2]} b={[x0 + mln, 1.66, 0.2]} r={0.018} mat={clay("#4A4250")} shadow={false} /> : null}
        <group position={[-0.35, 0.24, 1.0]} rotation={[0, 0.5 + t * 0.25, 0]} scale={0.4 * pop(t, T.but1 + 0.1)}><Built g={rock("sample", [hexagon(0.8)], 1.1, 1, ["#6F6963"], 0.12)} at={[0, -0.55, 0]} /></group>
      </Studio>
      <Tag p={[0.12, 1.98, 0]} view={V} on={pop(t, T.web + 0.1)} size={56} bg="#E7E2F2">միլիոնավոր տարի</Tag>
      {cut > 0.01 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={s.x - 320} y1={s.y + 24} x2={s.x - 320 + 640 * cut} y2={s.y - 24} stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg> : null}
      <Num p={[x0 + mln, -0.06, 0.4]} view={V} on={ramp(t, T.mil + 0.5, 0.3)} size={46}>1 մլն տարի</Num>
      <Tag p={[0.18, 0.62, 0.3]} view={V} on={pop(t, T.dated + 0.5)} size={50} bg={YEL}>127 700 ± 2 600 տարի</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the rock shrinks; a sheet held at its ends cannot, so it splits
const glowing = (k: number, dark = "#7A736B") => clay(hexMix(dark, "#C24A00", k), { rough: 0.85, emissive: "#B04400", glow: Math.round(k * 10) / 16 });
const sheet = () => cells("sheet", 15, 3.3, 3.3, 3);
const Shrink: Shot = ({ t, T }) => {
  const u = t - T.shr.start, V = shotAt(t, [{ at: 0, c: [0, 0.35, 0], h: 3.7, yaw: 0.5, pitch: 0.62 }, { at: T.shr.start, dur: 5.5, c: [0, 0.4, 0], h: 3.0, yaw: 0.25, pitch: 0.5 }]);
  const heat = lerp(1, 0.45, smooth((u - 0.4) / 2)) * (1 - 0.9 * smooth((t - T.cool + 0.2) / 1.4)), k = 1 - 0.2 * smooth((t - T.cool) / 1.4), sh = ramp(t, T.cool - 0.3, 0.3);
  const E: [V3, V3][] = [], c = 0.85, hh = 1.2;
  [[-c, -c], [c, -c], [c, c], [-c, c]].forEach(([x, z], i, A) => { const n = A[(i + 1) % 4]; E.push([[x, 0.01, z], [n[0], 0.01, n[1]]], [[x, hh, z], [n[0], hh, n[1]]], [[x, 0.01, z], [x, hh, z]]); });
  return (
    <>
      <Studio view={V} at={[0, 0.5, 0]} area={3} floor={false} bg="#C7D3D6" ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.1, 0]} size={[14, 0.2, 12]} r={0.02} mat={clay("#8D8174", { rough: 0.9 })} />
        <RBox at={[0, (hh * k) / 2, 0]} size={[2 * c * k, hh * k, 2 * c * k]} r={0.08} mat={glowing(heat)} />
        {sh > 0.02 ? E.map(([a, b], i) => <Seg key={i} a={a} b={b} r={0.013} mat={fade("#FFFFFF", 0.9 * sh)} shadow={false} />) : null}
        <Soft pts={vapour(t, 14, "ht", [0, 1.2, 0], [1.5, 0.1, 1.5], 1.0, 0.28, heat * 0.8, 0.5)} color="#FFE3C8" />
        {sh > 0.5 ? [-1, 1].map((s) => <Arrow3 key={s} a={[s * 1.42, 0.55, 0.95]} d={[-s * 0.42 * smooth((t - T.cool) / 0.6), 0, 0]} color={ORA} r={0.05} />) : null}
      </Studio>
      <Drawn>{t > T.cool - 0.1 ? "չափը մեծացված է" : DRAWN}</Drawn>
    </>
  );
};
const Sheet: Shot = ({ t, T }) => {
  const u = t - T.giant, V = shotAt(t, [{ at: 0, c: [0, 0.1, 0], h: 4.6, yaw: 0.35, pitch: 0.95 }, { at: T.giant, dur: 5, c: [0, 0.1, 0], h: 3.7, yaw: 0.12, pitch: 0.88 }]);
  const pull = smooth((t - T.point + 0.5) / 0.6) * (1 - smooth((t - T.splits + 0.25) / 0.3)), gap = smooth((t - T.splits + 0.1) / 0.8), heat = lerp(0.55, 0.12, smooth((u - 1) / 3.6)), shake = 0.012 * pull * Math.sin(t * 40);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.6} floor={false} bg="#C7D3D6" ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.72, 0]} size={[30, 0.2, 30]} r={0.02} mat={clay("#6B5B48", { rough: 0.95 })} /><mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]} material={drifting(2, 0.02 * t, 0)}><planeGeometry args={[2.9, 2.9]} /></mesh>
        {[[-2.45, 0, 1.5, 6.4], [2.45, 0, 1.5, 6.4]].map(([x, z, w, d], i) => <RBox key={i} at={[x, -0.18, z]} size={[w, 0.9, d]} r={0.06} mat={clay(EARTH, { rough: 0.95 })} />)}
        {[-2.45, 2.45].map((z, i) => <RBox key={`z${i}`} at={[0, -0.18, z]} size={[3.42, 0.9, 1.5]} r={0.06} mat={clay("#8B7458", { rough: 0.95 })} />)}
        <group position={[shake, 0, 0]}>{sheet().map((p, i) => { const c = middle(p); return <mesh key={i} position={[c[0], -0.5, c[1]]} scale={[1 - 0.075 * gap, 1, 1 - 0.075 * gap]} geometry={keep(`sheet${i}`, () => prism(p.map((q) => [q[0] - c[0], q[1] - c[1]] as P2), 0.6, 0.012))} material={glowing(heat, BASALT[i % 5])} castShadow receiveShadow />; })}</group>
        {pull > 0.02 ? [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2, r = 1.5; return <Arrow3 key={i} a={[r * Math.cos(a), 0.24, r * Math.sin(a)]} d={[-0.85 * pull * Math.cos(a), 0, -0.85 * pull * Math.sin(a)]} color="#FFFFFF" r={0.05} />; }) : null}
        <Soft pts={vapour(t, 14, "sh", [0, 0.1, 0], [3, 0.1, 3], 0.9, 0.3, 0.4 + 0.5 * gap, 0.5)} color="#FFD9B8" />
      </Studio>
      <Drawn on={1} />
    </>
  );
};

// ---------------------------------------------------------------- three cracks, 120 degrees, a hexagon
const DEG = Math.PI / 180;
const A0 = [90, 205, 300], A1 = [90, 210, 330]; // the cracks: first two sharp corners, then even
const Three: Shot = ({ t, T }) => {
  const e = smooth((t - T.eases + 0.3) / (T.equal - T.eases + 0.5)), th = A0.map((a, i) => Math.round(lerp(a, A1[i], e) * 2) / 2);
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 3.9, yaw: 0, pitch: 1.05 }, { at: T.six.start, dur: 7, c: [0, 0, 0], h: 3.5, yaw: 0.08, pitch: 1.18 }]);
  const flash = (i: number) => ramp(t, T.three + i * 0.22, 0.3), R = 1.62;
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.2} floor={false} bg="#C7D3D6" ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.7, 0]} size={[30, 0.2, 30]} r={0.02} mat={EMBER} />
        {th.map((a, i) => {
          const b = th[(i + 1) % 3] + (i === 2 ? 360 : 0), g = keep(`sector|${a}|${b}`, () => { const m = ((a + b) / 2) * DEG, w = Math.max(0.3, Math.sin(((b - a) / 2) * DEG)), o = 0.05 / w; return prism([[o * Math.cos(m), -o * Math.sin(m)], ...Array.from({ length: 17 }, (_, k) => { const q = lerp(a, b, k / 16) * DEG, side = k === 0 ? 0.05 : k === 16 ? -0.05 : 0; return [R * Math.cos(q) - side * Math.sin(q), -R * Math.sin(q) - side * Math.cos(q)] as P2; })], 0.55, 0.015); });
          return <mesh key={i} geometry={g} position={[0, -0.5, 0]} material={clay(["#7F786F", "#8A8277", "#746E68"][i], { rough: 0.85 })} castShadow receiveShadow />;
        })}
        {th.map((a, i) => flash(i) > 0.02 ? <Seg key={i} a={[0, 0.03, 0]} b={[(R + 0.02) * flash(i) * Math.cos(a * DEG), 0.03, -(R + 0.02) * flash(i) * Math.sin(a * DEG)]} r={0.045} mat={clay(ORA, { emissive: ORA, glow: 0.7 })} shadow={false} /> : null)}
        <Soft pts={vapour(t, 8, "th", [0, 0, 0], [2, 0.1, 2], 0.6, 0.2, 0.5, 0.5)} color="#FFD9B8" />
      </Studio>
      {th.map((a, i) => { const b = th[(i + 1) % 3] + (i === 2 ? 360 : 0), m = ((a + b) / 2) * DEG, r = (j: number) => Math.round(th[j + 1] - th[j]), v = i < 2 ? r(i) : 360 - r(0) - r(1); return <Tag key={i} p={[0.92 * Math.cos(m), 0.1, -0.92 * Math.sin(m)]} view={V} on={ramp(t, T.eases - 0.7, 0.3)} size={56} bg={e > 0.98 ? YEL : "#FFFFFF"}>{v}°</Tag>; })}
      <Drawn />
    </>
  );
};
const HR = 0.78;
const comb = (): P2[] => { const o: P2[] = []; const s = Math.sqrt(3) * HR; for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) { const x = s * (q + r / 2), z = 1.5 * HR * r + HR; if (Math.hypot(x, z) < 3.1) o.push([x, z]); } return o.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); };
const Comb: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 3.5, yaw: 0.08, pitch: 1.18 }, { at: T.such, dur: 2.6, c: [0, 0, 0.5], h: 4.7, yaw: -0.12, pitch: 0.98 }]), P = keep("comb", comb), hi = P.findIndex((p) => Math.abs(p[0]) < 0.01 && Math.abs(p[1] - HR) < 0.01), on = clamp01((t - T.hex + 0.35) / 0.8);
  const ring = hexagon(HR * 0.96, Math.PI / 6, P[hi]);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.8} floor={false} bg="#C7D3D6" ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.7, 0]} size={[30, 0.2, 30]} r={0.02} mat={EMBER} />
        {P.map((p, i) => { const k = i < 3 ? 1 : smooth((t - T.such - 0.15 - i * 0.05) / 0.4); return k < 0.02 ? null : <mesh key={i} geometry={keep("hexcell", () => prism(hexagon(HR * 0.955, Math.PI / 6), 0.55, 0.015))} position={[p[0], -0.5 - 0.5 * (1 - k), p[1]]} material={clay(BASALT[i % 5], { rough: 0.85 })} castShadow receiveShadow />; })}
        {ring.map((a, i) => { const b = ring[(i + 1) % 6], u = clamp01(on * 6 - i); return u <= 0 ? null : <Seg key={i} a={[a[0], 0.07, a[1]]} b={[lerp(a[0], b[0], u), 0.07, lerp(a[1], b[1], u)]} r={0.05} mat={clay(YEL, { emissive: YEL, glow: 0.5 })} shadow={false} />; })}
        <Soft pts={vapour(t, 10, "cb", [0, 0, 0], [4, 0.1, 4], 0.7, 0.2, 0.4, 0.5)} color="#FFD9B8" />
      </Studio>
      {ring.map((_, i) => { const m = (Math.PI / 6 + ((i + 0.5) * Math.PI) / 3); return <Num key={i} p={[P[hi][0] + 0.44 * Math.cos(m), 0.1, P[hi][1] + 0.44 * Math.sin(m)]} view={V} on={clamp01(on * 6 - i - 0.4)} size={46} color="#FFFFFF">{i + 1}</Num>; })}
      <Drawn />
    </>
  );
};

// ---------------------------------------------------------------- the viewer counts, then the twenty
const NUM7 = (p: Poly, i: number, out = 1): P2 => { const c = middle(p), a = p[i], b = p[(i + 1) % p.length], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(m[0] - c[0], m[1] - c[1]); return [m[0] + ((m[0] - c[0]) / l) * 34 * out, m[1] + ((m[1] - c[1]) / l) * 34 * out]; };
const Count: Shot = ({ t, T }) => {
  const near: Look2 = { x: 965, y: 1180, k: lerp(1.7, 2.05, smooth((t - T.cou.start) / 2.4)), sy: 700 }, z = smooth((t - T.this20 + 0.1) / 1.0), l: Look2 = { x: lerp(near.x, 1180, z), y: lerp(near.y, 777, z), k: lerp(near.k + 0.1 * smooth((t - T.your) / 4), 0.56, z), sy: lerp(700, 720, z) };
  const ask = ramp(t, T.your - 0.1, 0.35), wait = t - T.cou.end - 0.1, open = T.ans.start - T.cou.end - 0.4, left = Math.ceil(3 * (1 - wait / open)), seven = TRACED[0], w = 12 / l.k * 0.9;
  const six = TRACED.map((p, i) => i).filter((i) => TRACED[i].length === 6), five = TRACED.map((p, i) => i).filter((i) => TRACED[i].length === 5), sev = [0, 2, 9];
  const lit = (i: number) => { const n = TRACED[i].length, A = n === 6 ? six : n === 5 ? five : sev; return ramp(t, (n === 6 ? T.n13 : n === 5 ? T.n4 : T.n3) - 0.2 + A.indexOf(i) * (n === 6 ? 0.035 : 0.07), 0.15); };
  const nOf = (A: number[]) => A.filter((i) => lit(i) > 0.5).length, C = (n: number) => (n === 6 ? BLU : n === 5 ? PIN : YEL);
  return (
    <Photo {...COLS} look={l} back dim={0.1 + 0.1 * z} over={<>
      {wait > 0 && t < T.ans.start - 0.3 ? <div style={{ position: "absolute", left: 540 - 76, top: 1074, width: 152, height: 152, borderRadius: 90, background: `conic-gradient(${YEL} ${360 * (1 - wait / open)}deg, #FFFFFF55 0deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 120, height: 120, borderRadius: 70, background: "#2E2933", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 74, display: "flex", alignItems: "center", justifyContent: "center" }}>{left}</div></div> : null}
      {t < T.ans.start - 0.35 ? null : seven.map((_, i) => { const s = onPhoto(NUM7(seven, i), l), on = ramp(t, T.ans.start - 0.35 + i * 0.08, 0.15) * (1 - ramp(t, T.this20 + 0.1, 0.25)); return on < 0.02 ? null : <div key={i} style={{ position: "absolute", left: s.x - 36, top: s.y - 36, width: 72, height: 72, borderRadius: 40, background: YEL, border: "5px solid #2E2933", color: "#2E2933", fontFamily: FONT, fontWeight: 900, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", opacity: on, transform: `scale(${on})` }}>{i + 1}</div>; })}
      {([[6, T.n13, six, 214], [5, T.n4, five, 502], [7, T.n3, sev, 790]] as [number, number, number[], number][]).map(([n, at, A, x]) => <Tag key={n} x={x} y={1172} on={pop(t, at - 0.2)} size={45} bg={C(n)} ink={n === 7 ? "#2E2933" : "#FFFFFF"} line="#2E2933">{`${n} կողմ՝ ${nOf(A)}`}</Tag>)}
    </>}>
      {TRACED.map((p, i) => { const b = i === 0 ? 0 : ramp(t, T.this20 + 0.3 + i * 0.03, 0.3), c = lit(i); return b < 0.02 ? null : <g key={i}><polygon points={pts(shrunk(p, 0.97))} fill={c > 0.02 ? C(p.length) : "none"} fillOpacity={0.62 * c} stroke={c > 0.5 ? C(p.length) : "#FFFFFF"} strokeWidth={9 + 4 * c} strokeOpacity={b} strokeLinejoin="round" />{c > 0.3 ? <text x={middle(p)[0]} y={middle(p)[1] + 32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill={p.length === 7 ? "#2E2933" : "#FFFFFF"} opacity={c}>{p.length}</text> : null}</g>; })}
      <polygon points={pts(seven)} fill={YEL} fillOpacity={0.62 * lit(0)} stroke={t < T.ans.start || lit(0) > 0.5 || t < T.this20 ? YEL : "#FFFFFF"} strokeWidth={lerp(w, 13, z) * (1 + 0.18 * Math.sin(t * 5) * (1 - z))} strokeLinejoin="round" opacity={ask} />
      {lit(0) > 0.3 ? <text x={middle(seven)[0]} y={middle(seven)[1] + 32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill="#2E2933" opacity={lit(0)}>7</text> : null}
    </Photo>
  );
};

// ---------------------------------------------------------------- the crack goes down step by step; then the net seen from above gets even with depth
const CB = 3.0, CD = 1.9, CHI = 3.1; // the block
const colm = () => cells("colm", 34, CB, CD, 7);
const Down: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 4.7, yaw: 0.5, pitch: 0.36 }, { at: T.ste.start, dur: 7.2, c: [0, 1.5, 0], h: 4.2, yaw: 0.3, pitch: 0.26 }]);
  const go = [-0.4, 0.15, 0.8, 1.4, 2.0, 2.6, 3.1], u = t - T.step, n = go.reduce((a, g) => a + smooth((u - g) / 0.22), 0), last = go.filter((g) => u > g).slice(-1)[0] ?? -9, y = CHI - 0.25 - n * 0.37, flash = clamp01(1 - (u - last) / 0.5);
  return (
    <>
      <Studio view={V} at={[0, 1.4, 0]} area={3.6} floor={false} bg="#C7D3D6" ambient={0.6} shade={0.88}>
        <Wood c="#8D8174" />
        <RBox at={[0, y / 2, 0]} size={[CB - 0.03, y, CD - 0.03]} r={0.03} mat={glowing(0.85)} />
        <group position={[0, y, 0]} scale={[1, CHI - y, 1]}><Built g={rock("colm", colm(), 1, 0.945, BASALT, 0.004)} mat={warm(0.15)} /></group>
        <RBox at={[0, y, 0]} size={[CB + 0.02, 0.05, CD + 0.02]} r={0.02} mat={clay(YEL, { emissive: "#FF9A1A", glow: 0.4 + flash })} shadow={false} />
        <Arrow3 a={[1.85, y + 0.55, 0.6]} d={[0, -0.6, 0]} color={ORA} r={0.055} />
        <Soft pts={vapour(t, 14, "dw", [0, CHI, 0], [2.6, 0.1, 1.6], 1.0, 0.28, 0.6, 0.5)} color="#FFE3C8" />
      </Studio>
      <Tag p={[-0.55, Math.min(0.5, y / 2), CD / 2]} view={V} on={ramp(t, T.step - 0.6, 0.3) * clamp01((y - 0.35) * 6)} size={46} bg="#FFD2B0">դեռ տաք է</Tag>
      <Drawn />
    </>
  );
};
// Lloyd's walk of the 60 middles, taken at a fraction of a step
const walkNet = (): P2[][] => keep("walknet", () => { const o: P2[][] = [cells("netB", 60, 5.4, 6.2, 0).map(middle)]; for (let k = 1; k <= 26; k++) o.push(cells("netB", 60, 5.4, 6.2, k).map(middle)); return o; });
const NetView: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0.1], h: 3.7, yaw: 0.04, pitch: 1.2 }, { at: T.messy, dur: 7.3, c: [0, 0, 0.1], h: 3.35, yaw: -0.06, pitch: 1.24 }]);
  const at = [T.every - 0.1, T.every + 0.65, T.every + 1.45, T.other - 0.1, T.other + 0.6, T.m12 - 0.5], n = at.reduce((a, g) => a + smooth((t - g) / 0.45), 0), d = n / at.length, k = 26 * d ** 2.2, W1 = walkNet(), i0 = Math.min(25, Math.floor(k)), sites = W1[i0].map((p, i): P2 => [lerp(p[0], W1[i0 + 1][i][0], k - i0), lerp(p[1], W1[i0 + 1][i][1], k - i0)]);
  const g = keep(`netgeo${Math.round(k * 200)}`, () => rock(`netB${Math.round(k * 200)}`, voronoi(sites, 5.4, 6.2), 0.5, 0.94, BASALT, 0.02)), pair = smooth((t - T.m12 + 0.1) / 0.45), y1 = 420, y2 = 1090, my = lerp(y1, y2, d);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.8} floor={false} bg="#8E7C6C" ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.75, 0]} size={[30, 0.2, 30]} r={0.02} mat={EMBER} />
        <Built g={g} at={[0, -0.5, 0]} />
      </Studio>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - pair }}><rect x={84} y={y1 - 70} width={196} height={y2 - y1 + 140} rx={30} fill="#FFF7EE" stroke="#2E2933" strokeWidth={5} /><line x1={124} y1={y1} x2={124} y2={y2} stroke="#2E2933" strokeWidth={10} strokeLinecap="round" /><line x1={124} y1={y1} x2={124} y2={my} stroke={ORA} strokeWidth={16} strokeLinecap="round" />
        {[0, 1, 2].map((m) => <g key={m}><line x1={108} x2={146} y1={lerp(y1, y2, m / 2)} y2={lerp(y1, y2, m / 2)} stroke="#2E2933" strokeWidth={8} /><text x={162} y={lerp(y1, y2, m / 2) + 17} fontFamily={FONT} fontWeight={850} fontSize={46} fill="#2E2933">{m} մ</text></g>)}<circle cx={124} cy={my} r={20} fill={ORA} stroke="#2E2933" strokeWidth={6} /></svg>
      {pair > 0.01 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{[W1[0], W1[26]].map((q, j) => { const cx = j ? 754 : 286, ink = j ? "#2B7A4B" : "#C9402F"; return <g key={j} transform={`translate(${cx + (j ? 1 : -1) * 520 * (1 - pair)} 790)`}><rect x={-214} y={-345} width={428} height={690} rx={34} fill="#FFF7EE" stroke="#2E2933" strokeWidth={6} /><clipPath id={`net${j}`}><rect x={-190} y={-235} width={380} height={470} rx={18} /></clipPath><g clipPath={`url(#net${j})`}>{voronoi(q, 5.4, 6.2).map((c, i) => <polygon key={i} points={c.map((p) => `${p[0] * 118},${p[1] * 118}`).join(" ")} fill={["#8A8178", "#9A9086", "#7C756E"][i % 3]} stroke="#2E2933" strokeWidth={9} strokeLinejoin="round" />)}</g><text y={-268} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={ink}>{j ? "խորքում" : "մակերեսին"}</text><text y={310} textAnchor="middle" fontFamily={FONT} fontWeight={850} fontSize={46} fill="#2E2933">{j ? "կանոնավոր" : "խառը"}</text></g>; })}</svg> : null}
      <Drawn>{t < T.every - 0.1 ? "վերևից, մակերեսին" : d > 0.97 ? "վերևից, խորքում" : "վերևից, ավելի խորը"}</Drawn>
    </>
  );
};

// ---------------------------------------------------------------- the marks of the steps on the real columns
const Lines: Shot = ({ t, T }) => {
  const z = smooth((t - T.lin.start - 0.5) / 2.3), l: Look2 = { x: lerp(1500, 1768, z), y: lerp(1420, 1648, z), k: lerp(1.0, 2.9, z) + 0.12 * smooth((t - T.cross) / 5), sy: lerp(860, 760, z) };
  const one = (i: number) => clamp01((t - T.cross - i * 0.17) / 0.25) * (t < T.bit - 0.4 ? 1 : 0.001 + clamp01((t - T.bit - i * 0.27) / 0.12));
  return (
    <Photo {...COLS} look={l} dim={0.05}>
      {BANDS.map((b, i) => { const a = one(i); return a < 0.02 ? null : <g key={i}><polyline points={pts(b)} fill="none" stroke="#2E2933" strokeOpacity={0.55} strokeWidth={6.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${a} 1`} /><polyline points={pts(b)} fill="none" stroke={ORA} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${a} 1`} /></g>; })}
    </Photo>
  );
};

// ---------------------------------------------------------------- the same at home: starch and water by weight, a dry glass, thin columns
const GLOW = new THREE.MeshBasicMaterial({ color: "#FFF6CC" });
const STARCH = "#F7F2E6", WAT = "#7CCBF7", CR = 0.62, CH = 1.15;
const cup = (): [number, number][] => [[0, 0], [0.66, 0], [0.7, 0.05], [0.76, 1.6], [0.73, 1.6], [0.67, 0.09], [0, 0.07]];
const lump = (side: number) => rock(`lump${side}`, cells("lump", 210, 1.3, 1.3, 6).filter((p) => Math.sign(middle(p)[0] + 0.05 * Math.sin(middle(p)[1] * 9)) === side).map((p) => inside(p, disc(CR))), CH, 0.93, ["#F7F1E3", "#EFE7D4", "#FBF7EC", "#E9DFC9"], 0.008);
const Starch: Shot = ({ t, T }) => {
  const A = t < T.glass - 0.25, V = A ? shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 3.2, yaw: -0.16, pitch: 0.24 }, { at: T.sta.start, dur: 5, c: [0, 0.78, 0], h: 2.95, yaw: 0.08, pitch: 0.22 }])
    : shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 3.4, yaw: 0.05, pitch: 0.36 }, { at: T.glass - 0.2, dur: 3.5, c: [0, 1.0, 0], h: 3.1, yaw: 0.12, pitch: 0.34 }, { at: T.brk - 0.1, dur: 1.4, c: [0, 0.6, 0.1], h: 2.75, yaw: -0.05, pitch: 0.5 }, { at: T.thin - 0.2, dur: 1.4, c: [0, 0.55, 0.1], h: 2.45, yaw: 0.06, pitch: 0.42 }]);
  const p1 = pop(t, T.corn), p2 = pop(t, T.same + 0.4), tip = 0.14 * (p1 - smooth((t - T.same - 0.3) / 0.6)), dry = smooth((t - T.dry + 0.1) / 1.6), sp = smooth((t - T.brk + 0.05) / 0.45), out = smooth((t - T.brk + 0.45) / 0.4);
  const white = clay(hexMix("#EAF1F2", STARCH, dry), { rough: 0.3 + 0.6 * dry, coat: 0.6 * (1 - dry) });
  return (
    <>
      <Studio view={V} at={[0, 0.6, 0]} area={2.6} floor={false} bg="#C3D8D2" ambient={0.6} shade={0.88}>
        <Wood c="#B9875A" />
        {A ? <>
          <RBox at={[0, 0.07, 0]} size={[0.9, 0.14, 0.6]} r={0.05} mat={clay("#7A5AE0")} /><Seg a={[0, 0.1, 0]} b={[0, 0.78, 0]} r={0.06} mat={clay("#7A5AE0")} />
          <group position={[0, 0.8, 0]} rotation={[0, 0, tip]}>
            <RBox at={[0, 0, 0]} size={[2.5, 0.07, 0.12]} r={0.03} mat={clay("#5C43B0")} />
            {[-1, 1].map((s) => <group key={s} position={[s * 1.0, 0, 0]} rotation={[0, 0, -tip]}><Lathe at={[0, 0.03, 0]} name="ssbowl" pts={[[0, 0], [0.3, 0], [0.52, 0.32], [0.48, 0.32], [0.27, 0.05], [0, 0.05]]} mat={clay(s < 0 ? "#F2A541" : "#58B7A8", { rough: 0.4, side: THREE.DoubleSide })} />
              {s < 0 ? <Lathe at={[0, 0.2, 0]} name="ssheap" pts={[[0.42, 0], [0.41, 0.05], [0.2, 0.28], [0.06, 0.36], [0, 0.36]]} scale={[p1, p1, p1]} mat={clay(STARCH, { rough: 0.95 })} /> : <mesh position={[0, 0.27, 0]} scale={[p2 || 0.001, 1, p2 || 0.001]} material={clay(WAT, { rough: 0.05, coat: 1 })}><cylinderGeometry args={[0.45, 0.3, 0.05, 40]} /></mesh>}</group>)}
          </group>
        </> : <>
          <group position={[0, 2.4 * out * out, 0]} visible={out < 0.98}>
            <Seg a={[-1.0, 0, -0.35]} b={[-1.0, 1.75, -0.35]} r={0.05} mat={clay("#7A5AE0")} /><Seg a={[-1.0, 1.75, -0.35]} b={[-0.25, 2.12, -0.05]} r={0.05} mat={clay("#7A5AE0")} />
            <RBox at={[-1.0, 0.05, -0.35]} size={[0.6, 0.1, 0.5]} r={0.05} mat={clay("#5C43B0")} />
            <Lathe at={[0, 1.9, 0]} name="sslamp" pts={[[0.46, 0], [0.14, 0.34], [0, 0.36], [0, 0.32], [0.12, 0.3], [0.42, 0]]} mat={clay("#F2A541", { side: THREE.DoubleSide })} /><Ball at={[0, 1.96, 0]} r={[0.17, 0.17, 0.17]} mat={GLOW} />
            <mesh position={[0, 1.55, 0]} material={fade("#FFE9A0", 0.22 * pop(t, T.lamp), { side: THREE.DoubleSide })}><cylinderGeometry args={[0.42, 0.66, 0.7, 40, 1, true]} /></mesh>
          </group>
          {out < 0.98 ? <group position={[0, 1.5 * out * out, 0]}><Lathe at={[0, 0, 0]} name="sscup" pts={cup()} mat={fade("#CFEAF2", 0.34 * (1 - out), { rough: 0.05, coat: 1, side: THREE.DoubleSide })} shadow={false} /></group> : null}
          {sp < 0.02 ? <><mesh position={[0, 0.08 + CH / 2, 0]} material={white} castShadow receiveShadow><cylinderGeometry args={[lerp(0.72, 0.68, dry), 0.665, CH, 56]} /></mesh>
            {dry > 0.3 ? <mesh geometry={keep("sscrk", () => { const g: number[] = []; cells("lumpcr", 9, 1.3, 1.3, 1).map((p) => inside(p, disc(0.66))).forEach((p) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [(-0.007 * (b[1] - a[1])) / l, (0.007 * (b[0] - a[0])) / l]; g.push(a[0] + n[0], 0, a[1] + n[1], b[0] + n[0], 0, b[1] + n[1], b[0] - n[0], 0, b[1] - n[1], a[0] + n[0], 0, a[1] + n[1], b[0] - n[0], 0, b[1] - n[1], a[0] - n[0], 0, a[1] - n[1]); })); const x = new THREE.BufferGeometry(); x.setAttribute("position", new THREE.Float32BufferAttribute(g, 3)); x.computeVertexNormals(); return x; })} position={[0, 0.085 + CH, 0]} material={fade("#8A7A5E", clamp01(dry * 1.4 - 0.4), { side: THREE.DoubleSide })} /> : null}</>
            : [-1, 1].map((s) => <group key={s} position={[s * 0.62 * sp, 0.06 + 0.3 * sp * (1 - 0.3 * sp), 0.1 * sp]} rotation={[-0.3 * sp, s * 1.2 * sp, 0]}><Built g={lump(s)} /></group>)}
        </>}
      </Studio>
      {A ? <><Tag p={[-1.0, 1.72, 0]} view={V} on={p1} size={50}>օսլա</Tag><Tag p={[1.0, 1.72, 0]} view={V} on={p2} size={50} bg="#D8F0FC">ջուր</Tag><Tag p={[0, 0.42, 0.35]} view={V} on={pop(t, T.same + 0.6)} size={50} bg={YEL}>նույն քաշը</Tag></> : null}
      {!A && t < T.brk - 0.2 ? <Tag p={[0, 0.5, 0.75]} view={V} on={pop(t, T.glass)} size={50}>{t > T.week - 0.05 ? "մինչև 1 շաբաթ" : "չորանում է"}</Tag> : null}
      <Drawn />
    </>
  );
};
// the two side by side: what makes each of them shrink
const Twins: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 3.3, yaw: 0.12, pitch: 0.3 }, { at: T.why, dur: 3.4, c: [0, 0.75, 0], h: 3.05, yaw: -0.08, pitch: 0.28 }]), a = pop(t, T.why + 0.2), b = pop(t, T.stone);
  return (
    <>
      <Studio view={V} at={[0, 0.6, 0]} area={2.8} floor={false} bg="#C3D8D2" ambient={0.6} shade={0.88}>
        <Wood c="#B9875A" />
        <group position={[-0.85, 0, 0]} rotation={[0, -1.15, 0]}><Built g={lump(-1)} /></group>
        <group position={[0.85, 0, 0]} rotation={[0, 0.3, 0]}><Built g={rock("twin", [[0, 0], [1, 0], [0.5, 0.87], [-0.5, 0.87], [-1, 0], [-0.5, -0.87], [0.5, -0.87]].map(([x, z]) => hexagon(0.262, Math.PI / 6, [x * 0.45, z * 0.45])), 1.35, 0.96)} mat={warm(1 - smooth((t - T.why) / 3))} /></group>
        <Soft pts={vapour(t, 16, "tw1", [-0.85, 1.2, 0], [0.9, 0.05, 0.9], 0.8, 0.16, 0.9 * clamp01(a), 0.6)} color="#CFEAFB" />
        <Soft pts={vapour(t, 12, "tw2", [0.85, 1.35, 0], [0.9, 0.05, 0.9], 0.8, 0.18, 0.8 * clamp01(b), 0.6)} color="#FFC79A" />
      </Studio>
      <Tag p={[-0.85, 2.12, 0]} view={V} on={a} size={50} bg="#D8F0FC">չորանում է</Tag>
      <Tag p={[0.85, 2.12, 0]} view={V} on={b} size={50} bg="#FFD2B0">սառչում է</Tag>
      <Num p={[-0.85, 0.02, 1.02]} view={V} on={ramp(t, T.why + 0.1, 0.3)} size={48}>օսլա</Num><Num p={[0.85, 0.02, 1.02]} view={V} on={ramp(t, T.why + 0.1, 0.3)} size={48}>քար</Num>
      <Drawn />
    </>
  );
};

// ---------------------------------------------------------------- the river goes down through the layer
const LAYER = 2.6, BW = 5.2, BD = 2.4;
type Cutter = { g: THREE.BufferGeometry; x: Float32Array; y: Float32Array };
const layer = (): Cutter => keep("layer", () => {
  const P = cells("layer", 230, BW, BD, 10), pos: number[] = [], col: number[] = [], xs: number[] = [], c = new THREE.Color();
  P.forEach((p, i) => { const g = prism(shrunk(p, 0.93), LAYER, 0.012), a = g.attributes.position.array, m = middle(p); c.set(BASALT[Math.floor(rnd(`ly${i}`, 0, 5))]); const j = rnd(`lj${i}`, -0.07, 0.07); for (let k = 0; k < a.length; k += 3) { pos.push(a[k], a[k + 1], a[k + 2]); col.push(c.r, c.g, c.b); xs.push(m[0] + j); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return { g, x: new Float32Array(xs), y: Float32Array.from(pos.filter((_, i) => i % 3 === 1)) };
});
const cutAt = (x: number, bed: number) => Math.max(bed, bed + (Math.abs(x) - 0.42) * 6.5);
const River: Shot = ({ t, T }) => {
  const k = smooth((t - T.azat - 0.15) / (T.half + 0.5 - T.azat)), bed = lerp(LAYER, 0.1, k), V = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 5.1, yaw: 0.42, pitch: 0.42 }, { at: T.riv.start, dur: 7, c: [0, 1.35, 0], h: 4.5, yaw: 0.2, pitch: 0.34 }]), L = layer();
  const y = L.g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < L.y.length; i++) y.setY(i, Math.min(L.y[i], cutAt(L.x[i], bed)));
  y.needsUpdate = true;
  const wx = 0.44;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3.8} floor={false} bg={SKY} ambient={0.6} shade={0.88}>
        <RBox at={[0, -0.35, 0]} size={[BW + 0.06, 0.7, BD + 0.06]} r={0.04} mat={clay(EARTH, { rough: 0.95 })} />
        <mesh geometry={L.g} material={painted(0.88)} castShadow receiveShadow frustumCulled={false} />
        <RBox at={[0, bed + 0.03, 0]} size={[wx * 2, 0.07, BD + 0.1]} r={0.03} mat={clay("#3E9BD6", { rough: 0.12, coat: 1, env: 1.3 })} />
        {Array.from({ length: 9 }, (_, i) => { const z = -BD / 2 + ((rnd(`rz${i}`) * BD + t * 0.9) % BD); return <RBox key={i} at={[rnd(`rx${i}`, -0.32, 0.32), bed + 0.07, z]} size={[0.03, 0.012, 0.3]} r={0.006} mat={clay("#E4F5FF")} shadow={false} />; })}
        <RBox at={[0, bed / 2 - 0.02, BD / 2 + 0.05]} size={[wx * 1.7, bed + 0.05, 0.05]} r={0.02} mat={clay("#6DBBE8", { rough: 0.12, coat: 1, opacity: 0.85 })} />
      </Studio>
      <Tag x={540} y={1172} on={pop(t, T.half - 0.05)} size={56} bg={YEL}>տարեկան մոտ 0,5 մմ</Tag>
      <Drawn />
    </>
  );
};

// ---------------------------------------------------------------- in the gorge: 1 unit = 1 m
const HANG = () => cells("hang", 34, 4.6, 3.6, 5);
const hang = () => build("hanging", () => HANG().map((p, i) => { const c = middle(p), y0 = 2.75 + 0.18 * c[0] + 0.5 * (c[1] + 1.8) * 0.45 + rnd(`hy${i}`, -0.16, 0.16); return { g: prism(shrunk(p, 0.955), 9 - y0, 0.03), c: BASALT[Math.floor(rnd(`hc${i}`, 0, 5))], at: [0, y0, 0] as V3 }; }));
const back = () => build("backwall", () => cells("bw", 60, 12, 1.6, 6).map((p, i) => ({ g: prism(shrunk(p, 0.96), 9 + rnd(`bh${i}`, -0.3, 0.3), 0.03), c: ["#8A8279", "#7C756D", "#958C80"][i % 3], at: [0, 0, -3.2] as V3 })));
const Gorge: Shot = ({ t, T }) => {
  const clo = t >= T.clo.start - 0.05, V = clo ? shotAt(t, [{ at: 0, c: [0.05, 2.2, 0], h: 4.4, yaw: 0.02, pitch: -0.16, fov: 50 }, { at: T.clo.start, dur: 2.4, c: [0.1, 2.45, 0], h: 4.5, yaw: 0.12, pitch: -0.18, fov: 50 }]) : shotAt(t, [{ at: 0, c: [-0.1, 1.15, 0], h: 3.1, yaw: -0.25, pitch: 0.02, fov: 50 }, { at: T.now, dur: 3.4, c: [0.05, 2.1, 0], h: 4.5, yaw: 0, pitch: -0.14, fov: 50 }]);
  const upK = smooth((t - (clo ? T.up - 0.5 : T.now + 0.4)) / 0.7), pt = clo ? smooth((t - T.up) / 0.5) : 0;
  return (
    <>
      <Studio view={V} at={[0, 1.6, 0]} area={4.4} floor={false} bg={SKY} ambient={0.72} shade={0.8} keyDir={[3, 5, 7]}>
        <RBox at={[0, -0.2, 14]} size={[30, 0.4, 40]} r={0.05} mat={clay("#A8946F", { rough: 0.95 })} />
        <Built g={back()} />
        <Built g={hang()} at={[HX, 0, HZ]} />
        {Array.from({ length: 16 }, (_, i) => <Ball key={i} at={[rnd(`bx${i}`, -3, 3), 0.02, rnd(`bz${i}`, -1.6, 1.9)]} r={[rnd(`br${i}`, 0.08, 0.22), rnd(`bq${i}`, 0.06, 0.14), rnd(`bs${i}`, 0.08, 0.2)]} mat={clay(BASALT[i % 5], { rough: 0.95 })} />)}
        <Toy at={[-0.95, 0, 1.0]} yaw={0.75} look={{ top: "#F2A541", legs: "#4A5578", hair: "#4A3428", style: "short", logo: false }} pose={{ lean: -0.1 * upK, head: { pitch: -0.62 * upK, yaw: 0.12 }, arms: [{ swing: 0.1 }, pt > 0.02 ? { to: [0.3, lerp(1.0, 1.72, pt), 0.3], pole: [1, -0.4, 0] } : { swing: 0.05 }], face: { eyes: 1, look: [0.2, 0.7 * upK], smile: 0.8, open: 0.3 * upK } }} />
      </Studio>
      <Drawn />
    </>
  );
};
const HX = 0.95, HZ = -0.4;
// the real ceiling again: six sides to count, the ruler that did not draw them, the cracks that did
const Last: Shot = ({ t, T }) => {
  const u = t - T.sides, P = TRACED[2 + 6], z = smooth((t - T.last + 0.1) / 1.0), c = middle(P), l: Look2 = { x: lerp(c[0], 1180, z), y: lerp(c[1] + 10, 1000, z), k: lerp(1.75 + 0.12 * clamp01(u / 1.4), 0.9, z), sy: lerp(740, 860, z) }, r = smooth((t - T.last - 0.05) / 0.35), no = ramp(t, T.rul2 + 0.35, 0.25), fall = smooth((t - T.crk + 0.05) / 0.5), band = ramp(t, T.last, 0.4);
  return (
    <Photo {...COLS} look={l} dim={0.1} over={<>
      {P.map((_, i) => { const s = onPhoto(NUM7(P, i), l), on = clamp01((u + 0.05 - i * 0.09) / 0.12) * (1 - z); return on < 0.02 ? null : <div key={i} style={{ position: "absolute", left: s.x - 36, top: s.y - 36, width: 72, height: 72, borderRadius: 40, background: YEL, border: "5px solid #2E2933", color: "#2E2933", fontFamily: FONT, fontWeight: 900, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", opacity: on, transform: `scale(${on})` }}>{i + 1}</div>; })}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g transform={`translate(540 ${820 + 1500 * fall * fall}) rotate(${-14 + 30 * fall})`} opacity={r}>
        <rect x={-400} y={-52} width={800} height={104} rx={12} fill={YEL} stroke="#2E2933" strokeWidth={7} />{Array.from({ length: 39 }, (_, i) => <line key={i} x1={-380 + i * 20} y1={-52} x2={-380 + i * 20} y2={i % 5 ? -24 : -4} stroke="#2E2933" strokeWidth={i % 5 ? 4 : 6} />)}
        {no > 0.02 ? <><line x1={-130} y1={-130} x2={-130 + 260 * no} y2={-130 + 260 * no} stroke={RED} strokeWidth={36} strokeLinecap="round" /><line x1={130} y1={-130} x2={130 - 260 * no} y2={-130 + 260 * no} stroke={RED} strokeWidth={36} strokeLinecap="round" /></> : null}</g></svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(180deg, #FFF7EE 58%, rgba(255,247,238,0))", opacity: band }} />
    </>}>
      {TRACED.map((p, i) => { const a = clamp01((t - T.crk + 0.05 - i * 0.02) / 0.35); return a <= 0 ? null : <polygon key={i} points={pts(p)} fill="none" stroke={ORA} strokeWidth={14} strokeLinejoin="round" pathLength={1} strokeDasharray={`${a} 1`} />; })}
      <polygon points={pts(P)} fill="none" stroke={YEL} strokeWidth={9} strokeLinejoin="round" opacity={ramp(t, T.sides - 0.1, 0.2) * (1 - z)} />
    </Photo>
  );
};

const plan = (T: Tm): [number, Shot][] => [[-1, Hook], [T.crack - 0.05, Cracks], [T.flo.start - 0.05, Flow], [T.web - 0.05, Age], [T.shr.start - 0.05, Shrink], [T.giant - 0.05, Sheet], [T.six.start - 0.05, Three], [T.such - 0.05, Comb], [T.cou.start - 0.05, Count], [T.ste.start - 0.05, Down], [T.messy - 0.05, NetView], [T.lin.start - 0.05, Lines], [T.sta.start - 0.05, Starch], [T.why - 0.05, Twins], [T.riv.start - 0.05, River], [T.now - 0.05, Gorge], [T.sides - 0.2, Last]];
const Scene = film(times, plan, "Ո՞վ է տաշել|այս քարերը", "Քանոնը չի գծել։|Ճաքերն են գծել", {});

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.ruler - 0.1, name: "swish" }, { t: T.none, name: "thud" }, { t: T.crack + 0.1, name: "tick" }, { t: T.lava, name: "whoosh" }, { t: T.h20, name: "pop" }, { t: T.dated + 0.5, name: "ding" }, { t: T.splits, name: "thud" }, { t: T.equal + 0.2, name: "pluck3" }, { t: T.hex, name: "chime" }, { t: T.ans.start, name: "ding" }, { t: T.n13, name: "pluck1" }, { t: T.n4, name: "pluck2" }, { t: T.n3, name: "pluck3" }, { t: T.step, name: "tick" }, { t: T.cross, name: "swish" }, { t: T.brk, name: "thud" }, { t: T.half, name: "pop" }, { t: T.last + 0.1, name: "chime" }];
};
export const STONE_SYMPHONY: StudioDef = { id: "StoneSymphony3D", short: "stone_symphony", page: [SKY, "#A98C6C"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], capTop: 1380 };
