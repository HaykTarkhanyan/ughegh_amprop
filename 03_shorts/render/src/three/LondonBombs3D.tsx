// london_bombs: did the flying bombs of 1944 aim at certain squares of South London? (03_shorts/london_bombs: script, PLAN.md). 3D studio (DECISIONS #77, #81); replaces the
// Manim draft. A war in which people died: no explosions, no ruins, nobody laughs.
//   hook      a map room at night: a woman weighs two squares of the map in her hands, one with three pins, one with none; then a sight glides over the whole map
//   target    a family pulls the blackout curtain; the flying bomb over the roofs; the whole city in the ring; Londoners at a map in a shelter; a boy's buttons roll over the tiles
//   study     a frame is laid on the south of the city, cut into 576 squares, 537 pins fall; one square is 500 m wide: the same square laid on a district of Yerevan
//   counts    the 229 empty squares rise, then the 35 with three pins; the two groups as two stacks, and three seconds to choose
//   model     the orange book; rain on paving stones (39 drops on 42 slabs, the mean of the map): every drop for itself, the same rain everywhere; a machine counts out orange squares; one drop in every slab is not chance
//   showcase  on a roof the squares of the map have become a skyline: white what was counted, orange what the model says; searchlights on 0 and 3
//   doubt     the square is a part of the city; today's study finds more in the south; back to the columns, which slide into each other; the sight goes out
//   takeaway  morning: the curtain opens, the two squares again
// Colours: red = a hit, white = what was counted (the squares of the map themselves), orange = the model, mint light = taking aim, lilac = a question, yellow = "look here" (and the chosen area).
// The numbers of squares with 0, 1, 2, 3, 4, 7 pins are Clarke's (229, 211, 93, 35, 7, 1: 576 squares, 537 hits); where they lie is shuffled with a seed (tagged). The model's
// columns are computed here from 537/576.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useFrame, useThree } from "@react-three/fiber";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, shuffled } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, Lathe, RBox, Seg, Studio as Stage, Swarm, Tag, Tube, W, clay, fade, gloss, metal, screenOf, shotAt } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EYE, EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Cuff, aimHand, handField, nets, skinMat, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { BX, Built, CY, SP, build, hexMix, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Num } from "./parts/labels";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Soft } from "./parts/air";
import { Ararat, Sky } from "./parts/winter";
import { Tick } from "./parts/things";
import RAW from "../data/london_bombs.json";

// Only a mark in the shots: `SceneIn` takes its props and draws them all in one `Stage` (the kit's studio) that stays from cut to cut. A canvas for each shot meant new shaders
// (0.7 to 5 s) and new reflections at every cut.
const Studio: React.FC<StudioProps> = () => null;
const HIT = "#D7263D", MODEL = "#F2A800", AIM = "#A9F0CC", LOOKH = "#FFD43B", INK = "#2E2933", ASK = "#C9B8FF";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => Math.sin(Math.PI * clamp01((t - a) / d));
const r10 = (k: number) => Math.round(k * 10) / 10;
const blink = (t: number, o = 0) => { const u = (((t + o * 1.37) % 3.3) + 3.3) % 3.3; return u < 0.18 ? Math.abs(u / 0.09 - 1) : 1; };
const io = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b - 0.2, 0.2));

// ---------------------------------------------------------------- speed: things that do not move in themselves are melted into one shape for each material
// `Fuse` draws its children as they are once, then reads their meshes and from the next frame on draws the melted shapes: same materials, same places, far fewer draws.
// The children must look the same whenever `k` is the same. Not for things that fade or carry a picture.
type Melted = { g: THREE.BufferGeometry; m: THREE.Material; cast: boolean; recv: boolean };
const MELT = new Map<string, Melted[]>();
const ball = (w: number, h: number) => once(`lb-ball${w}`, () => new THREE.SphereGeometry(1, w, h));
const isKitBall = (g: THREE.BufferGeometry) => { const q = (g as THREE.SphereGeometry).parameters; return g.type === "SphereGeometry" && q?.widthSegments === 40 && q.heightSegments === 28; };
// the kit's ball has 2,160 triangles whatever its size: buttons, curls and finger-thick things get fewer (the outline moves by less than half a pixel)
const Lighter: React.FC = () => {
  const scene = useThree((q) => q.scene);
  useFrame(() => scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || !isKitBall(m.geometry)) return; const k = Math.max(m.scale.x, m.scale.y, m.scale.z); if (k < 0.045) m.geometry = ball(20, 14); else if (k < 0.12) m.geometry = ball(28, 20); }), 0.5);
  return null;
};
const meltGroup = (root: THREE.Object3D): Melted[] | null => {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(), by = new Map<string, { m: THREE.Material; cast: boolean; recv: boolean; pos: number[]; nor: number[]; col: number[]; ix: number[] }>(), v = new THREE.Vector3(), n = new THREE.Vector3(), N3 = new THREE.Matrix3();
  let ok = true;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh, mat = mesh.material as THREE.MeshPhysicalMaterial;
    if (!mesh.isMesh) return;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh || mat.map || mat.transparent) { ok = false; return; }
    const M = inv.clone().multiply(mesh.matrixWorld), key = `${mat.uuid}|${mesh.castShadow}|${mesh.receiveShadow}`, flip = M.determinant() < 0, g = isKitBall(mesh.geometry) && M.getMaxScaleOnAxis() < 0.045 ? ball(20, 14) : mesh.geometry;
    N3.getNormalMatrix(M);
    const b = by.get(key) ?? { m: mat, cast: mesh.castShadow, recv: mesh.receiveShadow, pos: [], nor: [], col: [], ix: [] };
    by.set(key, b);
    const P = g.attributes.position, Q = g.attributes.normal, C = g.attributes.color, ix = g.index, n0 = b.pos.length / 3, from = g.drawRange.start, to = Math.min(ix ? ix.count : P.count, from + g.drawRange.count);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M); n.fromBufferAttribute(Q, i).applyMatrix3(N3).normalize();
      b.pos.push(v.x, v.y, v.z); b.nor.push(n.x, n.y, n.z);
      if (mat.vertexColors) b.col.push(C.getX(i), C.getY(i), C.getZ(i));
    }
    for (let i = from; i + 2 < to; i += 3) for (const d of flip ? [0, 2, 1] : [0, 1, 2]) b.ix.push(n0 + (ix ? ix.getX(i + d) : i + d));
  });
  if (!ok) return null;
  return [...by.values()].map((b) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3)); g.setIndex(b.ix);
    if (b.col.length) g.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
    g.computeBoundingSphere();
    return { g, m: b.m, cast: b.cast, recv: b.recv };
  });
};
const Fuse: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => {
  const ref = useRef<THREE.Group>(null), hit = MELT.get(k);
  useLayoutEffect(() => { if (!MELT.has(k) && ref.current) { const m = meltGroup(ref.current); if (!m) throw new Error(`Fuse ${k}: has something that cannot be melted`); MELT.set(k, m); } });
  return <group ref={ref} dispose={null}>{hit ? hit.map((q, i) => <mesh key={`m${i}`} geometry={q.g} material={q.m} castShadow={q.cast} receiveShadow={q.recv} />) : children}</group>;
};

// the kit's hand (parts/toyhand.tsx) took 2 to 3 s of script for each pose and side; this is the same field, sampled every 4.2 instead of 3.2 mm, far cells skipped, without the
// film of water, and the left hand is the mirrored right one: about a twelfth of the work
const LO: V3 = [-0.12, -0.1, -0.066], HI: V3 = [0.12, 0.066, 0.186];
const handShape = (pose: HandPose) => once(`lb-hand${pose}`, () => {
  const f = handField(pose, 1), s = 0.012, n = [0, 1, 2].map((a) => Math.ceil((HI[a] - LO[a]) / s) + 2), far = new Float32Array(n[0] * n[1] * n[2]).fill(NaN);
  const near = (x: number, y: number, z: number) => { const i = Math.floor((x - LO[0]) / s) + 1, j = Math.floor((y - LO[1]) / s) + 1, k = Math.floor((z - LO[2]) / s) + 1, q = i + n[0] * (j + n[1] * k); if (i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2]) return f(x, y, z);
    if (Number.isNaN(far[q])) far[q] = f(LO[0] + (i - 0.5) * s, LO[1] + (j - 0.5) * s, LO[2] + (k - 0.5) * s); return Math.abs(far[q]) > 0.016 ? far[q] : f(x, y, z); };
  return nets(near, LO, HI, 0.0042, [0])[0];
});
const Hand: React.FC<{ at: V3; q: THREE.Quaternion; th?: number; pose?: HandPose }> = ({ at, q, th = 1, pose = "open" }) => <group position={at} quaternion={q}><mesh geometry={handShape(pose)} material={skinMat(0)} scale={[th, 1, 1]} castShadow receiveShadow /></group>;

const times = (S: Timeline) => ({
  three0: S.at("hook", "3"), other: S.at("hook", "Մյուսում"), none: S.at("hook", "ոչ"), aimQ: S.at("hook", "Հատո՞ւկ"), aim2: S.at("hook", "նշան"),
  target: S.beat("target"), war: S.at("target", "համաշխարհային"), lon: S.at("target", "Լոնդոնին"), ger: S.at("target", "գերմանական"), v1: S.at("target", "ֆաու"), fly: S.at("target", "թռչող"), city: S.at("target", "Քաղաքը"), purp: S.at("target", "միտումնավոր"), folk: S.at("target", "Լոնդոնցիները"), noticed: S.at("target", "նկատում"), clus: S.at("target", "կուտակումները"), sep: S.at("target", "Առանձին"), places: S.at("target", "վայրե՞րն"), aimed: S.at("target", "թիրախավորում"), or: S.at("target", "թե՞"), chance: S.at("target", "պատահական"),
  study: S.beat("study"), chose: S.at("study", "ընտրեցին"), n144: S.at("study", "144"), area: S.at("study", "տարածք"), cut: S.at("study", "բաժանեցին"), n576: S.at("study", "576"), equal: S.at("study", "հավասար"), them: S.at("study", "Դրանցում"), n537: S.at("study", "537"), each: S.at("study", "Ամեն"), side: S.at("study", "կողմը"), n500: S.at("study", "500"), yer: S.at("study", "Երևանի"), dist: S.at("study", "թաղամասում"), imag: S.at("study", "պատկերացրու"), that: S.at("study", "այդ"), long: S.at("study", "երկար"), wide: S.at("study", "լայն"),
  counts: S.beat("counts"), empty: S.at("counts", "դատարկ", 0), but35: S.at("counts", "Իսկ"), n35: S.at("counts", "35"), n3: S.at("counts", "3", 1), look: S.at("counts", "Նայի՛ր"), you: S.at("counts", "Քեզ"), qEmpty: S.at("counts", "դատարկ", 1), qRep: S.at("counts", "կրկնվող"), cEnd: S.beat("counts").end,
  model: S.beat("model"), took: S.at("model", "վերցրին"), poi: S.at("model", "Պուասոնի"), inModel: S.at("model", "Այս"), indep: S.at("model", "անկախ"), mean: S.at("model", "միջին"), whole: S.at("model", "ամբողջ"), calc: S.at("model", "Հաշվեցին"), m0: S.at("model", "դատարկ"), m1: S.at("model", "1"), m2: S.at("model", "2"), m3: S.at("model", "ավելի"), rnd: S.at("model", "Պատահականը"), every: S.at("model", "ամեն"), same: S.at("model", "նույն", 1),
  show: S.beat("showcase"), white: S.at("showcase", "Սպիտակները"), seen: S.at("showcase", "դիտված"), orange: S.at("showcase", "նարնջագույնները"), very: S.at("showcase", "Շատ"), close: S.at("showcase", "մոտ"), also: S.at("showcase", "Մոդելն"), sEmpty: S.at("showcase", "դատարկ"), multi: S.at("showcase", "բազմակի"), comp: S.at("showcase", "Համեմատի՛ր"), c0: S.at("showcase", "0"), c3: S.at("showcase", "3"),
  doubt: S.beat("doubt"), all: S.at("doubt", "ամբողջ"), no: S.at("doubt", "Ոչ"), wider: S.at("doubt", "Ավելի"), south: S.at("doubt", "հարավում"), dens: S.at("doubt", "խտություն"), our: S.at("doubt", "Մեր"), sel: S.at("doubt", "ընտրված"), size: S.at("doubt", "այս"), obs: S.at("doubt", "դիտվածը"), near: S.at("doubt", "մոտ"), byCh: S.at("doubt", "պատահական"), here: S.at("doubt", "Այստեղ"), sign: S.at("doubt", "կուտակումների"), notF: S.at("doubt", "չգտան"),
  take: S.beat("takeaway"), spec: S.at("takeaway", "հատուկ"), cause: S.at("takeaway", "պատճառի"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the data: 576 squares, 537 hits
const N = 24, OBS = [229, 211, 93, 35, 7, 1], LAM = 537 / 576;
const EXPE = (() => { const p = [0, 1, 2, 3, 4].map((k) => (576 * Math.exp(-LAM) * Math.pow(LAM, k)) / [1, 1, 2, 6, 24][k]); return [...p, 576 - p.reduce((a, b) => a + b, 0)]; })();
const CAT = ["0", "1", "2", "3", "4", "5+"], dec = (x: number) => x.toFixed(2).replace(".", ",");
type Cell = { i: number; c: number; r: number; n: number; k: number; rank: number; v: number; pins: [number, number][] };
const CELLS: Cell[] = (() => {
  const kinds = shuffled(OBS.flatMap((n, k) => Array.from({ length: n }, () => (k === 5 ? 7 : k))), "lb-509"), rank = [0, 0, 0, 0, 0, 0];
  return kinds.map((n, i) => {
    const k = Math.min(5, n), pins: [number, number][] = [];
    for (let j = 0, tries = 0; pins.length < n; j++, tries++) { const q: [number, number] = [(random(`lbx${i}|${j}`) - 0.5) * 0.7, (random(`lbz${i}|${j}`) - 0.5) * 0.7], gap = Math.max(0.2, 0.33 - tries * 0.002); if (pins.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > gap)) pins.push(q); }
    return { i, c: i % N, r: Math.floor(i / N), n, k, rank: rank[k]++, v: Math.floor(random(`lbv${i}`) * 3), pins };
  });
})();
const PINS = CELLS.flatMap((c) => c.pins.map((q, j) => ({ c, q, j })));
if (CELLS.length !== 576 || PINS.length !== 537) throw new Error(`london_bombs: ${CELLS.length} squares, ${PINS.length} pins`);
const FALL = (() => { const o = shuffled(PINS.map((_, i) => i), "lb-fall"), at = new Map<string, number>(); o.forEach((p, i) => at.set(`${PINS[p].c.i}|${PINS[p].j}`, i / PINS.length)); return at; })(); // the order in which the pins fall
const pick = (n: number, c: number, r: number) => CELLS.filter((q) => q.n === n).sort((a, b) => Math.hypot(a.c - c, a.r - r) - Math.hypot(b.c - c, b.r - r))[0];
const TRIPLE = pick(3, 12, 14), TRIO2 = pick(3, 6, 8), TRIO3 = pick(3, 17, 9);

// ---------------------------------------------------------------- one square of the map: 1 x 1, its top on y 0, streets and roofs in paper white
const roofG = (w: number, d: number, h: number) => once(`lbroof${w}|${d}|${h}`, () => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2));
const terrace = (x: number, z: number, len: number, turn = false): Part[] => [{ g: BX(0.15, 0.05, len), c: "#FFFFFF", at: [x, 0.025, z], rot: [0, turn ? Math.PI / 2 : 0, 0] }, { g: roofG(0.17, len, 0.05), c: "#F1E8DC", at: [x, 0.05, z], rot: [0, turn ? Math.PI / 2 : 0, 0] }];
const bush = (n: number) => once(`lb-bush${n}`, () => new THREE.IcosahedronGeometry(1, n)); // light trees: hundreds of squares carry them
const tileGeo = (v: number, fine = false, far = false) => build(`lb-tile${v}${fine}${far}`, () => {
  const o: Part[] = [{ g: BX(0.95, 0.16, 0.95, fine ? 0.03 : 0), c: "#ECE7DA", at: [0, -0.08, 0] }];
  if (v === 0) o.push(...[-0.36, -0.14, 0.14, 0.36].flatMap((x) => terrace(x, 0, 0.84)));
  if (v === 1) o.push(...[-0.36, -0.14].flatMap((z) => terrace(0, z, 0.84, true)), ...terrace(-0.34, 0.22, 0.4), ...terrace(-0.12, 0.22, 0.4), { g: BX(0.42, 0.02, 0.42), c: "#D3E0C6", at: [0.22, 0.01, 0.22] }, ...[[0.12, 0.12], [0.32, 0.18], [0.2, 0.34]].map(([x, z]): Part => ({ g: fine ? SP(1) : bush(far ? 0 : 1), c: "#BFD3B0", at: [x, 0.05, z], s: [0.06, 0.05, 0.06] })));
  if (v === 2) o.push(...terrace(-0.24, -0.35, 0.4, true), ...terrace(0.24, -0.35, 0.4, true), ...terrace(-0.36, 0.1, 0.56), ...terrace(0.36, 0.1, 0.56), ...terrace(0, 0.35, 0.42, true), { g: BX(0.4, 0.015, 0.36), c: "#D9E3CD", at: [0, 0.008, 0.03] });
  return o;
});
const pinGeo = (fine = false, far = false) => build(`lb-pin${fine}${far}`, () => [{ g: CY(0.02, 0.32, fine ? 12 : far ? 3 : 5), c: "#C9CFD8", at: [0, 0.16, 0] }, { g: once(`lb-ph${fine}${far}`, () => new THREE.SphereGeometry(0.118, fine ? 32 : far ? 8 : 12, fine ? 24 : far ? 6 : 8)), c: HIT, at: [0, 0.34, 0] }]);
const pinMat = () => painted(0.3, { coat: 0.6, emissive: HIT, glow: 0.12 });
const white = (name: string, make: () => THREE.BufferGeometry) => build(`lb-w-${name}`, () => [{ g: make(), c: "#ffffff" }]);
const useInst = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const m = useMemo(() => { const q = new THREE.InstancedMesh(geo, mat, n); q.frustumCulled = false; return q; }, [geo, mat, n]); m.castShadow = true; m.receiveShadow = true; return m; };
const VLIST = [0, 1, 2].map((v) => CELLS.filter((c) => c.v === v)), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const WHITE = new THREE.Color("#FFFFFF");
const TileSet: React.FC<{ v: number; M: THREE.Matrix4[] | null; tint?: (c: Cell) => string; far?: boolean }> = ({ v, M, tint, far }) => {
  const L = VLIST[v], m = useInst(tileGeo(v, false, far), painted(0.9), L.length), C = new THREE.Color();
  if (M) {
    L.forEach((c, i) => { m.setMatrixAt(i, M[c.i]); m.setColorAt(i, tint ? C.set(tint(c)) : WHITE); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  return <primitive object={m} />;
};
// all squares and pins: `put` places a square, `pin` a pin over its square (height in squares, or null while it is not there yet). `still`: a name for a map that stands: it is
// worked out once; `far`: a pin's head is less than 5 pixels large, so it and the trees have fewer sides
const Squares: React.FC<{ put: (c: Cell) => THREE.Matrix4 | null; tint?: (c: Cell) => string; pin?: (c: Cell, j: number) => number | null; bare?: boolean; still?: string; far?: boolean }> = ({ put, tint, pin, bare, still, far }) => {
  const done = useRef(""), pm = useInst(pinGeo(false, far), pinMat(), PINS.length), stands = still !== undefined && done.current === still, M = stands ? null : CELLS.map((c) => put(c) ?? ZERO), L = new THREE.Matrix4();
  if (M) {
    PINS.forEach((p, i) => { const h = bare ? null : pin ? pin(p.c, p.j) : 0; pm.setMatrixAt(i, h === null ? ZERO : L.makeTranslation(p.q[0], h, p.q[1]).premultiply(M[p.c.i])); pm.setColorAt(i, WHITE); });
    pm.instanceMatrix.needsUpdate = true;
  }
  done.current = still ?? "";
  return <>{[0, 1, 2].map((v) => <TileSet key={v} v={v} M={M} tint={tint} far={far} />)}<primitive object={pm} /></>;
};
// one square on its own, large
const BigTile: React.FC<{ at: V3; rot?: V3; s: number; pins?: [number, number][]; v?: number; hop?: (i: number) => number }> = ({ at, rot = [0, 0, 0], s, pins = [], v = 2, hop = () => 0 }) => (
  <group position={at} rotation={rot} scale={s}><Built g={tileGeo(v, true)} />{pins.map(([x, z], i) => <mesh key={i} position={[x, hop(i), z]} geometry={pinGeo(true)} material={pinMat()} castShadow />)}</group>
);
const THREE3: [number, number][] = [[-0.22, -0.12], [0.2, -0.2], [0.06, 0.24]];
// the model's squares: orange, one for each expected square, the last one cut to its fraction
const ETILES = EXPE.flatMap((e, k) => Array.from({ length: Math.ceil(e) }, (_, j) => ({ k, j, w: Math.min(1, e - j) })));
const RX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const inStack = (x0: number, y0: number, z0: number, q: number, w: number, rank: number, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x0 + ((rank % w) - (w - 1) / 2) * q, y0 + (Math.floor(rank / w) + 0.5) * q, z0), RX, new THREE.Vector3(q * s, q * s, q * s));
const ModelTiles: React.FC<{ at: (k: number) => V3; q: number; grow: (k: number) => number; w?: number; from?: V3; tint?: (k: number) => string }> = ({ at, q, grow, w = 5, from, tint }) => {
  const m = useInst(white("otile", () => new RoundedBoxGeometry(0.94, 0.94, 2.4, 1, 0.06)), painted(0.45, { coat: 0.25, env: 0.55 }), ETILES.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color();
  ETILES.forEach((e, i) => {
    const a = clamp01((grow(e.k) * (EXPE[e.k] + 14) - e.j) / 14), p = at(e.k), x = p[0] + ((e.j % w) - (w - 1) / 2 - (1 - e.w) / 2) * q, y = p[1] + (Math.floor(e.j / w) + 0.5) * q, f = smooth(a);
    const o: V3 = from ? [lerp(from[0], x, f), lerp(from[1], y, f) + 0.25 * Math.sin(Math.PI * f), lerp(from[2], p[2], f)] : [x, y + (1 - f) * 0.35, p[2]];
    m.setMatrixAt(i, a <= 0 ? ZERO : M.compose(new THREE.Vector3(...o), Q, new THREE.Vector3(q * e.w, q, q)));
    m.setColorAt(i, C.set(tint?.(e.k) ?? MODEL));
  });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return <primitive object={m} />;
};

// ================================================================ on the page
const RIMT = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #172038`), "0 6px 18px #0E142A90"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 84 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 160, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {text.split("|").map((l, i, L) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1230 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? INK : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RIMT,
      background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>
);
const Note: React.FC<{ on: number; x?: number; y?: number; children: React.ReactNode }> = ({ on, x = 850, y = 1072, children }) => <Tag x={x} y={y} on={on} size={32} bg="#FFFFFF">{children}</Tag>;

// ================================================================ people
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type PP = { t: number; at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; aim?: V3; hs?: number; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode; seed?: number };
type Who = Omit<PP, "look">;
const lim = (x: number, a: number) => Math.max(-a, Math.min(a, x));
// a person who looks at a point of the world: the head takes the share `hs` of the turn, the eyes the rest; blinks by itself
const Pn: React.FC<PP> = ({ t, look, pose, hands = [], eyes = {}, aim, hs = 0.6, at = [0, 0, 0], yaw = 0, scale = 1, children, seed = 0, ...p }) => {
  let ps = pose, e: EyesP = eyes;
  if (aim) {
    const h = pose.head ?? {}, q = new THREE.Vector3(...aim).applyMatrix4(headOf(at, yaw, { ...pose, head: {} }, scale).invert()).sub(new THREE.Vector3(0, EYE.y, EYE.z));
    ps = { ...pose, head: { yaw: lim(Math.atan2(q.x, q.z) * hs, 1) + (h.yaw ?? 0), pitch: lim(-Math.atan2(q.y, Math.hypot(q.x, q.z)) * hs, 0.5) + (h.pitch ?? 0), roll: h.roll } };
    e = { ...aimEyes(headOf(at, yaw, ps, scale), aim), ...eyes };
  }
  const w = wrists(ps, [0, 0, 0], 0);
  return (
    <EyePerson at={at} yaw={yaw} scale={scale} look={look} pose={ps} eyes={{ ...e, open: (e.open ?? 0.87) * blink(t, seed) }} {...p}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const own = (at: V3, yaw: number, p: V3, s = 1): V3 => { const x = (p[0] - at[0]) / s, z = (p[2] - at[2]) / s, c = Math.cos(yaw), q = Math.sin(yaw); return [c * x - q * z, (p[1] - at[1]) / s, q * x + c * z]; }; // a point of the world in a person's frame
const ring = (r: number, w: number) => once(`lbt${r}|${w}`, () => new THREE.TorusGeometry(r, w, 12, 60));
const Jacket: React.FC<{ c: string; shirt?: string; tie?: string }> = ({ c, shirt = "#DCE6F2", tie = "#26304A" }) => {
  const gold = metal("#D9B250", { rough: 0.3 }), d = clay(c, { rough: 0.85 });
  return (
    <Fuse k={`jacket${c}${shirt}${tie}`}>
      <Ball at={[0, 0.415, 0.088]} r={[0.06, 0.1, 0.05]} mat={clay(shirt)} /><Seg a={[0, 0.47, 0.117]} b={[0, 0.34, 0.146]} r={0.014} r2={0.02} mat={clay(tie)} />
      {[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.074, 0.505, 0.065]} b={[s * 0.02, 0.3, 0.139]} r={0.018} r2={0.013} mat={d} /><RBox at={[s * 0.1, 0.33, 0.112]} size={[0.076, 0.07, 0.022]} r={0.01} rot={[0, s * 0.5, 0]} mat={d} /><Ball at={[s * 0.1, 0.335, 0.127]} r={0.009} mat={gold} shadow={false} />{[0.22, 0.13].map((y) => <Ball key={y} at={[s * 0.035, y, 0.124]} r={0.011} mat={gold} shadow={false} />)}</group>)}
      <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.78, 1.4]} geometry={ring(0.166, 0.013)} material={d} castShadow /><RBox at={[0, 0.045, 0.133]} size={[0.05, 0.04, 0.014]} r={0.006} mat={gold} />
    </Fuse>
  );
};
const SkirtW: React.FC<{ c: string }> = ({ c }) => <Lathe at={[0, 0.44, 0]} name="lb-skirt" pts={[[0.215, 0], [0.22, 0.02], [0.195, 0.2], [0.172, 0.36], [0.165, 0.42]]} mat={clay(c, { rough: 0.8, side: THREE.DoubleSide })} />;
const Moustache: React.FC<{ c: string }> = ({ c }) => <Fuse k={`moust${c}`}>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.01, -0.06, 0.206]} b={[s * 0.075, -0.074, 0.188]} r={0.022} r2={0.016} mat={clay(c, { rough: 0.85 })} /><Seg a={[s * 0.075, -0.074, 0.188]} b={[s * 0.112, -0.055, 0.17]} r={0.016} r2={0.006} mat={clay(c, { rough: 0.85 })} /></group>)}</Fuse>;
const Specs: React.FC = () => <Fuse k="specs">{[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.082, 0.028, 0.188]} rotation={[0, s * 0.16, 0]} geometry={ring(0.071, 0.0075)} material={gloss("#3A2A22")} castShadow /><Seg a={[s * 0.152, 0.035, 0.175]} b={[s * 0.2, 0.03, 0.0]} r={0.006} mat={gloss("#3A2A22")} /></group>)}<Seg a={[-0.016, 0.034, 0.2]} b={[0.016, 0.034, 0.2]} r={0.007} mat={gloss("#3A2A22")} /></Fuse>;
const Headset: React.FC = () => { const m = gloss("#2B2F3A"); return <Fuse k="headset"><mesh rotation={[0, 0, 0]} position={[0, 0.0, -0.01]} geometry={once("lb-hs", () => new THREE.TorusGeometry(0.243, 0.014, 10, 40, Math.PI))} material={m} castShadow />{[-1, 1].map((s) => <group key={s}><Ball at={[s * 0.24, -0.02, -0.005]} r={[0.036, 0.062, 0.062]} mat={m} /><Ball at={[s * 0.262, -0.02, -0.005]} r={[0.022, 0.034, 0.034]} mat={metal("#AEB6C2")} /></group>)}<Tube name="lb-mic" pts={[[0.255, -0.07, 0.02], [0.225, -0.13, 0.12], [0.12, -0.145, 0.205]]} r={0.0075} mat={m} /><Ball at={[0.115, -0.145, 0.207]} r={0.02} mat={m} /></Fuse>; };
const CapO: React.FC<{ c: string }> = ({ c }) => (
  <Fuse k={`cap${c}`}><group position={[0, 0.125, -0.02]} rotation={[-0.2, 0, 0]}>
    <mesh position={[0, 0.045, 0]} material={clay("#5A4632")} castShadow><cylinderGeometry args={[0.222, 0.216, 0.075, 44]} /></mesh><mesh position={[0, 0.115, 0]} material={clay(c)} castShadow><cylinderGeometry args={[0.285, 0.225, 0.07, 44]} /></mesh><Ball at={[0, 0.15, 0]} r={[0.285, 0.042, 0.285]} mat={clay(c)} />
    <Ball at={[0, 0.016, 0.2]} r={[0.16, 0.014, 0.095]} rot={[0.22, 0, 0]} mat={gloss("#2B2219")} /><Ball at={[0, 0.095, 0.245]} r={[0.024, 0.028, 0.012]} mat={metal("#D9B250", { rough: 0.3 })} />
  </group></Fuse>
);
const OPER: ToyLook = { top: "#5F82BC", legs: "#40557F", hair: "#7B4A2C", style: "bun", shoes: "#2B2530", logo: false };
const OFFI: ToyLook = { top: "#93885B", legs: "#6E6645", hair: "#8F8984", style: "short", shoes: "#3A2A20", logo: false, skin: "#F0BD98" };
const ANAL: ToyLook = { top: "#7D5A47", sleeve: "#F1ECE0", legs: "#463F4F", hair: "#CFC8BD", style: "short", shoes: "#2B2530", logo: false, skin: "#F6CFB2" };
const Oper: React.FC<Who> = (p) => <Pn {...p} look={OPER} seed={1} onTorso={<Jacket c="#4F70A6" />} onHead={<><Headset />{p.onHead}</>}><SkirtW c="#40557F" />{p.children}</Pn>;
const Offi: React.FC<Who> = (p) => <Pn {...p} look={OFFI} seed={2} onTorso={<Jacket c="#7F754C" shirt="#E9E0C4" tie="#5A4E30" />} onHead={<><Moustache c="#8A7B6B" />{p.onHead ?? <CapO c="#93885B" />}</>} />;
const Anal: React.FC<Who> = (p) => <Pn {...p} look={ANAL} seed={3} onHead={<><Specs /><Fuse k="ansides">{[-1, 1].map((s) => <Ball key={s} at={[s * 0.19, 0.05, 0.02]} r={[0.03, 0.07, 0.06]} mat={clay("#CFC8BD", { rough: 0.8 })} />)}</Fuse></>}
  onTorso={<Fuse k="anvest"><Ball at={[0, 0.41, 0.085]} r={[0.062, 0.11, 0.052]} mat={clay("#F1ECE0")} /><Seg a={[0, 0.47, 0.116]} b={[0, 0.31, 0.148]} r={0.015} r2={0.022} mat={clay("#2F6B63")} />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.078, 0.5, 0.06]} b={[s * 0.02, 0.27, 0.139]} r={0.013} mat={clay("#69493A")} />)}{[0.2, 0.12, 0.04].map((y) => <Ball key={y} at={[0, y, 0.13]} r={0.01} mat={clay("#D9C9A8")} shadow={false} />)}</Fuse>} />;

// ================================================================ the map room: petrol walls, dark wood, a heavy blackout curtain
const drape = (name: string, w: number, h: number, folds: number, amp: number) => once(`lb-dr|${name}`, () => { const g = new THREE.PlaneGeometry(w, h, folds * 10, 14).translate(w / 2, -h / 2, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = -P.getY(i) / h; P.setZ(i, amp * (0.55 + 0.45 * y) * Math.sin((x / w) * folds * Math.PI * 2 + 0.5 * Math.sin(y * 3 + x * 5)) + 0.25 * amp * Math.sin((x / w) * folds * 13)); } g.computeVertexNormals(); return g; });
// a pair of curtains hung at the middle of their rail; open 0-1
const Curtains: React.FC<{ at: V3; w: number; h: number; open: number; c?: string; folds?: number }> = ({ at, w, h, open, c = "#232C48", folds = 5 }) => (
  <group position={at}><Seg a={[-w / 2 - 0.1, 0.03, 0]} b={[w / 2 + 0.1, 0.03, 0]} r={0.018} mat={metal("#B98F45")} />{[-1, 1].map((s) => <mesh key={s} position={[(s * w) / 2, 0, 0]} scale={[-s * lerp(1.02, 0.24, open), 1, lerp(1, 1.7, open)]} geometry={drape(`c${w}|${h}`, w / 2, h, folds, 0.035)} material={clay(c, { rough: 0.95, side: THREE.DoubleSide })} castShadow receiveShadow />)}</group>
);
const WX = 0.62, WY = 1.82;
const opsGeo = () => build("lb-ops", () => {
  const o: Part[] = [{ g: BX(12, 3.6, 0.1), c: "#30566A", at: [0, 2.7, -1.77] }, { g: BX(12, 1.0, 0.14), c: "#54392D", at: [0, 0.5, -1.73] }, { g: BX(12, 0.07, 0.2), c: "#855F47", at: [0, 1.03, -1.72] }, { g: BX(12, 0.1, 9), c: "#6E5240", at: [0, -0.05, 2.4] }, { g: BX(12, 0.12, 0.05), c: "#3F2B22", at: [0, 0.06, -1.65] }];
  for (let i = 0; i < 12; i++) o.push({ g: BX(0.78, 0.66, 0.02), c: "#664839", at: [-5.1 + i * 0.93, 0.56, -1.655] });
  for (let i = 0; i < 14; i++) o.push({ g: BX(12, 0.004, 0.012), c: "#543C2E", at: [0, 0.002, -1.4 + i * 0.32] });
  // a shelf with files, pipes along the wall
  for (const y of [1.42, 1.86]) { o.push({ g: BX(1.0, 0.04, 0.24), c: "#855F47", at: [-1.32, y, -1.6] }); let x = -1.78; for (let i = 0; x < -0.88; i++) { const w = 0.05 + 0.045 * random(`fw${y}${i}`), h = 0.24 + 0.09 * random(`fh${y}${i}`); if (random(`fg${y}${i}`) > 0.12) o.push({ g: BX(w, h, 0.17), c: ["#5F8C84", "#48699A", "#A39473", "#D8CFB9", "#76678C", "#7C9A72"][Math.floor(random(`fc${y}${i}`) * 6)], at: [x + w / 2, y + 0.02 + h / 2, -1.6], rot: [0, 0, random(`ft${y}${i}`) > 0.85 ? 0.12 : 0] }); x += w + 0.012; } }
  o.push({ g: CY(0.035, 12, 12), c: "#44708A", at: [0, 2.98, -1.66], rot: [0, 0, Math.PI / 2] }, { g: CY(0.024, 12, 12), c: "#44708A", at: [0, 2.89, -1.67], rot: [0, 0, Math.PI / 2] });
  return o;
});
const Dial: React.FC<{ at: V3; r: number; t: number }> = ({ at, r, t }) => (
  <group position={at} scale={r}><Fuse k="dial"><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#3B2A22")} castShadow><cylinderGeometry args={[1.14, 1.14, 0.24, 56]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} material={clay("#F6F1E2", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.24, 56]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.8 * Math.sin((i * Math.PI) / 6), 0.8 * Math.cos((i * Math.PI) / 6), 0.17]} size={i % 3 ? [0.05, 0.12, 0.02] : [0.09, 0.2, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay("#2E3B52")} shadow={false} />)}
    <Seg a={[0, 0, 0.19]} b={[0.42 * Math.sin(-1.1), 0.42 * Math.cos(-1.1), 0.19]} r={0.055} mat={clay(INK)} shadow={false} /><Seg a={[0, 0, 0.21]} b={[0.68 * Math.sin(0.5), 0.68 * Math.cos(0.5), 0.21]} r={0.04} mat={clay(INK)} shadow={false} /></Fuse><Seg a={[0, 0, 0.23]} b={[0.76 * Math.sin(t * 1.05), 0.76 * Math.cos(t * 1.05), 0.23]} r={0.018} mat={clay("#48699A")} shadow={false} /></group>
);
const LampG: React.FC<{ at: V3; up?: number }> = ({ at, up = 1.6 }) => (
  <group position={at}><Fuse k={`lamp${up}`}><Seg a={[0, 0.16, 0]} b={[0, up, 0]} r={0.008} mat={clay("#1E2430")} /><Lathe at={[0, 0, 0]} name="lb-lamp" pts={[[0.235, 0], [0.24, 0.012], [0.15, 0.1], [0.06, 0.15], [0.05, 0.2], [0, 0.2]]} mat={gloss("#3E7A68", { side: THREE.DoubleSide })} /><Ball at={[0, 0.015, 0]} r={0.06} mat={clay("#FFF3CC", { emissive: "#FFE2A0", glow: 1.5 })} shadow={false} /></Fuse></group>
);
const roofs = () => build("lb-winroofs", () => Array.from({ length: 11 }, (_, i): Part[] => { const h = 0.16 + 0.22 * random(`wr${i}`), x = -0.62 + i * 0.125; return [{ g: BX(0.13, h, 0.02), c: "#8C86AE", at: [x, -0.74 + h / 2, 0] }, ...(i % 2 ? [{ g: roofG(0.14, 0.02, 0.07), c: "#8C86AE", at: [x, -0.74 + h, 0] as V3 }] : [{ g: BX(0.03, 0.08, 0.02), c: "#8C86AE", at: [x + 0.03, -0.7 + h, 0] as V3 }])]; }).flat());
// what is behind the curtain in the morning: a window with paper strips against flying glass, roofs and a pink sky
const DawnWindow: React.FC = () => (
  <group position={[WX, WY, -1.7]}>
    <mesh position={[0, 0, 0.005]} material={canvasMat("lb-dawn", 64, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#8FB8E4"); q.addColorStop(0.45, "#F3D3C6"); q.addColorStop(0.75, "#FFDFA0"); q.addColorStop(1, "#FFC98A"); g.fillStyle = q; g.fillRect(0, 0, 64, 256); })}><planeGeometry args={[1.36, 1.5]} /></mesh>
    <Soft color="#FFF2C8" pts={[{ p: [0.18, -0.2, 0.03], r: 0.5, a: 0.8 }]} /><group position={[0, 0, 0.02]}><Built g={roofs()} mat={painted(0.9)} /></group>
    <Fuse k="dawnwin">{[-0.34, 0.34].flatMap((x) => [-0.375, 0.375].flatMap((y) => [-1, 1].map((s) => <RBox key={`${x}${y}${s}`} at={[x, y, 0.035]} size={[0.03, 0.98, 0.006]} r={0.002} rot={[0, 0, s * 0.73]} mat={clay("#FFF6E2", { rough: 0.9 })} shadow={false} />)))}
    {[[0, 0.78, 1.5, 0.08], [0, -0.78, 1.56, 0.1], [-0.71, 0, 0.08, 1.6], [0.71, 0, 0.08, 1.6], [0, 0, 0.05, 1.5], [0, 0, 1.4, 0.05]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, 0.07]} r={0.012} mat={clay("#E9E2D2")} />)}</Fuse>
  </group>
);
const Ops: React.FC<Omit<StudioProps, "children"> & { t: number; dawn?: number; shades?: boolean; children: React.ReactNode }> = ({ t, dawn = 0, shades = true, children, ...p }) => (
  <Studio at={[0, 0.9, -0.1]} area={2.3} floor={false} bg="#22404F" light={2.15} ambient={lerp(0.62, 0.85, dawn)} shade={0.8} keyColor={dawn > 0.5 ? "#FFE6C8" : "#FFE3B4"} keyDir={dawn > 0.5 ? [3.6, 5, 4.4] : [-1.5, 6, 3.4]} {...p}>
    <Built g={opsGeo()} /><Dial at={[-0.42, 1.98, -1.66]} r={0.2} t={t} />
    {dawn > 0.02 ? <DawnWindow /> : null}
    <Curtains at={[WX, 2.68, -1.52]} w={1.62} h={1.72} open={dawn} />
    {shades ? [-0.95, 0.95].map((x) => <group key={x} position={[x, 4.1, -0.1]} rotation={[0, 0, 0.02 * Math.sin(t * 1.3 + x)]}><LampG at={[0, -1.6, 0]} /></group>) : null}<Soft color="#FFDF9A" pts={[-0.95, 0.95].map((x) => ({ p: [x, 2.42, -0.1] as V3, r: 0.75, a: 0.42 * (1 - 0.7 * dawn) }))} />{[-0.95, 0.95].map((x) => <pointLight key={x} position={[x, 2.3, 0.1]} color="#FFD08A" intensity={2.6 * (1 - 0.6 * dawn)} distance={4.5} decay={1.6} />)}
    {dawn > 0.02 ? <pointLight position={[WX, 1.9, -1.1]} color="#FFCF9E" intensity={4 * dawn} distance={5} decay={1.4} /> : null}
    {children}
  </Studio>
);

// ================================================================ the tilted map table
type Tab = { at: V3; tilt: number; S: number };
const TAB: Tab = { at: [0, 0.9, 0.02], tilt: 0.42, S: 1.56 };
const tabM = (T: Tab) => new THREE.Matrix4().makeTranslation(...T.at).multiply(new THREE.Matrix4().makeRotationX(T.tilt));
const tabP = (T: Tab, x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(tabM(T)); return [v.x, v.y, v.z]; };
const cellP = (T: Tab, c: Cell, y = 0): V3 => tabP(T, ((c.c - 11.5) * T.S) / N, y, ((c.r - 11.5) * T.S) / N);
const onTab = (B: THREE.Matrix4, T: Tab, c: Cell, lift = 0, s = 1) => { const p = T.S / N; return new THREE.Matrix4().makeTranslation((c.c - 11.5) * p, lift * p, (c.r - 11.5) * p).multiply(new THREE.Matrix4().makeScale(p * s, p * s, p * s)).premultiply(B); };
const Board: React.FC<{ T: Tab; children?: React.ReactNode; felt?: string }> = ({ T, children, felt = "#3D5F57" }) => {
  const s = T.S + 0.1, w = clay("#8A5D3E", { rough: 0.55, coat: 0.2 }), y1 = T.at[1] - Math.sin(T.tilt) * s * 0.42, y2 = T.at[1] + Math.sin(T.tilt) * s * 0.42, z1 = T.at[2] + Math.cos(T.tilt) * s * 0.42, z2 = T.at[2] - Math.cos(T.tilt) * s * 0.42;
  return (
    <>
      {children ? <group position={T.at} rotation={[T.tilt, 0, 0]}>{children}</group> : null}
      <Fuse k={`board${T.at}|${T.tilt}|${T.S}|${felt}`}>
      <group position={T.at} rotation={[T.tilt, 0, 0]}><RBox at={[0, -0.055, 0]} size={[s, 0.08, s]} r={0.02} mat={clay(felt, { rough: 0.95 })} />{[[0, s / 2 + 0.03, s + 0.12, 0.07], [0, -s / 2 - 0.03, s + 0.12, 0.07]].map(([x, z, a, b], i) => <RBox key={i} at={[x, -0.035, z]} size={[a, 0.1, b]} r={0.02} mat={w} />)}{[-1, 1].map((q) => <RBox key={q} at={[q * (s / 2 + 0.03), -0.035, 0]} size={[0.07, 0.1, s + 0.12]} r={0.02} mat={w} />)}</group>
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * s * 0.43, 0, z1]} b={[q * s * 0.43, y1 - 0.06, z1]} r={0.035} mat={w} /><Seg a={[q * s * 0.43, 0, z2]} b={[q * s * 0.43, y2 - 0.06, z2]} r={0.035} mat={w} /></group>)}
      </Fuse>
    </>
  );
};
// the sight, a ring of light with four marks, in the plane of the table (local xz)
const Sight: React.FC<{ at: V3; r: number; k?: number; turn?: number; w?: number }> = ({ at, r, k = 1, turn = 0, w = 0.05 }) => {
  if (k <= 0.03) return null;
  const m = clay(AIM, { emissive: AIM, glow: 0.9, rough: 0.4 });
  return <group position={at} rotation={[-Math.PI / 2, 0, turn]} scale={r * k}><Fuse k={`sight${w}`}><mesh geometry={ring(1, w)} material={m} castShadow /><mesh geometry={ring(0.34, w * 0.7)} material={m} />{[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <Seg key={i} a={[0.56 * Math.cos(a), 0.56 * Math.sin(a), 0]} b={[1.32 * Math.cos(a), 1.32 * Math.sin(a), 0]} r={w} mat={m} />; })}</Fuse></group>;
};
const QM: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; rot?: V3 }> = ({ at, s, c = ASK, rot = [0, 0, 0] }) => { const m = gloss(c, { emissive: c, glow: 0.35 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={rot}><Fuse k={`q${c}`}><Tube name="lb-q" pts={QM} r={0.09} mat={m} /><Ball at={QM[0]} r={0.09} mat={m} /><Ball at={QM[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></Fuse></group>; };

// ================================================================ hook
// she weighs two squares of the map: hands behind them, the faces of the squares to us
const Weighing: React.FC<{ t: number; a: number; b: number; aim: V3; face: ToyPose["face"]; low?: number; nod?: number; hop?: (i: number) => number; tip?: number }> = ({ t, a, b, aim, face, low = 0, nod = 0, hop, tip = 0 }) => {
  const X = 0.92, up = new THREE.Vector3(0, Math.sin(X), -Math.cos(X)), nn = new THREE.Vector3(0, Math.cos(X), Math.sin(X)), s = 0.42, at: V3 = [0, 0, -0.38];
  const c = (q: number, k: number): V3 => [q * 0.365, 1.2 + k - 0.12 * low, 0.3];
  const hand = (q: number, k: number): V3 => { const p = c(q, k), v = new THREE.Vector3(...p).addScaledVector(up, -0.22).addScaledVector(nn, -0.095); return [v.x * 0.97, v.y, v.z]; };
  const pose: ToyPose = { arms: [{ to: hand(-1, a), pole: [-1, -0.9, -0.3] }, { to: hand(1, b), pole: [1, -0.9, -0.3] }], head: { roll: 0.05 * Math.sin(t * 0.9), pitch: nod }, face };
  return (
    <>
      <Oper t={t} at={at} pose={pose} aim={aim} hs={0.45} hands={[{ i: 0, dir: [0.1, up.y, up.z], up: [-nn.x, -nn.y, -nn.z], pose: "flat" }, { i: 1, dir: [-0.1, up.y, up.z], up: [-nn.x, -nn.y, -nn.z], pose: "flat" }]} />
      <group position={at}><BigTile at={c(-1, a)} rot={[X, 0.14, 0]} s={s} v={2} pins={THREE3} hop={hop} /><BigTile at={c(1, b)} rot={[X + 0.16 * tip, -0.14 - 0.3 * tip, 0]} s={s} v={1} /></group>
    </>
  );
};
const LOWT: Tab = { at: [0, 0.62, 0.55], tilt: 0.3, S: 1.7 };
const Weigh: React.FC<ShotP> = ({ t, T }) => {
  const A = bump(t, T.three0 - 0.1, 0.9), B = bump(t, T.none - 0.15, 0.9), k = smooth((t - T.other + 0.15) / 0.35), q = smooth((t - T.aimQ + 0.5) / 0.3), L: V3 = [-0.42, 1.2, 0.2], R: V3 = [0.42, 1.2, 0.2];
  const aim = mix3(mix3(L, R, k), [0.1, 1.45, 5], q), cam = shotAt(t, [{ at: 0, c: [0, 1.36, -0.1], h: 1.26, yaw: -0.1, pitch: 0.1 }, { at: 0, dur: 4.7, c: [0, 1.38, -0.1], h: 1.13, yaw: 0.1 }]), B0 = tabM(LOWT);
  return (
    <>
      <Ops t={t} view={cam} at={[0, 1.1, 0]} area={1.6}>
        <Board T={LOWT} /><Squares still="low" put={(c) => onTab(B0, LOWT, c)} />
        <Weighing t={t} hop={(i) => 0.22 * bump(t, T.three0 - 0.06 + 0.16 * i, 0.3)} tip={bump(t, T.other + 0.1, 1.5)} a={0.04 * A - 0.012 + 0.008 * Math.sin(t * 2)} b={0.04 * B - 0.008 * Math.sin(t * 2)} aim={aim} face={{ smile: -0.45, worry: 0.55, brow: 0.35 + 0.3 * q, open: 0, blush: 0.4 }} />
      </Ops>
      <Tag p={[-0.4, 0.98, 0.1]} view={cam} dy={14} on={1 + 0.12 * A} size={54} bg="#FFD9DE" line={HIT}>3 հարված</Tag>
      <Tag p={[0.4, 0.98, 0.1]} view={cam} dy={14} on={1 + 0.12 * B} size={54}>0 հարված</Tag>
    </>
  );
};
// the crew at the far edge of the table
const CZ = -1.0;
type CrewP = { t: number; aim: V3; faces: [ToyPose["face"], ToyPose["face"], ToyPose["face"]]; point?: V3 | null; lean?: number; talk?: number; shakeA?: number; pointK?: number };
const Crew: React.FC<CrewP> = ({ t, aim, faces, point, lean = 0.14, shakeA = 0, pointK = 1 }) => {
  const oa: V3 = [0.02, 0, CZ - 0.05], rest: V3 = [0.24, 1.25, -0.66], tip = point ? mix3(rest, point, pointK) : rest, o = own(oa, 0, tip);
  const edge = (x: number, at: V3): V3 => own(at, 0, [x, 1.25, -0.76]), pa: V3 = [-0.72, 0, CZ], an: V3 = [0.76, 0, CZ];
  return (
    <>
      <Oper t={t} at={pa} yaw={0.18} aim={aim} pose={{ lean, arms: [{ to: edge(-0.92, pa), pole: [-1, -0.4, -0.5] }, { to: [0.075, 1.315 + 0.008 * Math.sin(t * 2.2), 0.235], pole: [0.8, -1, 0.1] }], face: faces[0] }} hands={[{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.25, 1, -0.05], up: [0.4, 0.1, 1], pose: "fist" }]} />
      <Offi t={t} at={oa} aim={aim} pose={{ lean: lean + 0.06, arms: [{ to: edge(-0.22, oa), pole: [-1, -0.4, -0.5] }, { to: o, pole: [1, -0.3, -0.6] }], face: faces[1] }} hands={[{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [0.1, -0.35, 1], up: [0, 1, 0.3], pose: "point" }]} />
      <Anal t={t} at={an} yaw={-0.18} aim={aim} pose={{ lean, arms: [{ to: [-0.1, 1.17, 0.3], pole: [-1, -0.9, 0] }, { to: edge(0.95, an), pole: [1, -0.4, -0.5] }], head: { yaw: shakeA }, face: faces[2] }} hands={[{ i: 0, dir: [0.5, 0.7, 0.5], up: [-0.5, 0.2, 0.8], pose: "fist" }, { i: 1, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }]}><Seg a={[-0.09, 1.2, 0.38]} b={[0.01, 1.35, 0.4]} r={0.009} mat={gloss("#E7C65A")} /></Anal>
    </>
  );
};
const SightOver: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.aimQ - 0.25, u = smooth((t - s0 - 0.05) / 0.5), v = smooth((t - T.aim2) / 0.4), P = [pick(1, 3, 17), TRIO3, TRIPLE].map((c) => [((c.c - 11.5) * TAB.S) / N, 0.13, ((c.r - 11.5) * TAB.S) / N] as V3), at = mix3(mix3(P[0], P[1], u), P[2], v), w = tabP(TAB, ...at), B0 = tabM(TAB);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, -0.05], h: 2.3, yaw: 0.36, pitch: 0.42 }, { at: s0, dur: 1.6, c: [0.02, 1.33, -0.05], h: 2.08, yaw: 0.12, pitch: 0.38 }]);
  return (
    <Ops t={t} view={cam}>
      <Board T={TAB}><Sight at={at} r={0.17} turn={0.5 * (1 - v)} /></Board><Squares still="tab" far put={(c) => onTab(B0, TAB, c)} />
      <Crew t={t} aim={w} point={[w[0] + 0.02, w[1] + 0.12, -0.42]} pointK={v} faces={[{ smile: -0.3, worry: 0.5, brow: 0.3 }, { smile: -0.5, worry: -0.5, brow: 0 }, { smile: -0.2, brow: 0.5 }]} />
    </Ops>
  );
};

// ================================================================ night outside
const shaftGeo = () => once("lb-shaft", () => { const g = new THREE.CylinderGeometry(1, 0.05, 1, 40, 16, true).translate(0, 0.5, 0), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const k = Math.pow(1 - clamp01(P.getY(i)), 1.5); c.push(k, k, k); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const shaftMat = (c: string, k: number) => once(`lb-shm${c}${Math.round(k * 40)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(c).multiplyScalar(Math.round(k * 40) / 40), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, toneMapped: false, fog: false }));
const YU = new THREE.Vector3(0, 1, 0);
// a searchlight's beam from a to b, r wide at its end
const Shaft: React.FC<{ a: V3; b: V3; r: number; k?: number; c?: string }> = ({ a, b, r, k = 1, c = "#BFD6FF" }) => {
  if (k <= 0.03) return null;
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(YU, d.normalize());
  return <group position={A} quaternion={q}>{[[1, 0.12], [0.62, 0.12], [0.3, 0.13]].map(([w, o], i) => <mesh key={i} scale={[r * w, L, r * w]} geometry={shaftGeo()} material={shaftMat(c, o * k)} renderOrder={4} />)}</group>;
};
const RIV = (x: number) => -0.34 + 0.2 * Math.sin(x * 2.1 + 0.4) + 0.1 * Math.sin(x * 4.6);
const PARK = [[-1.1, 0.75, 0.24], [0.62, 1.25, 0.2], [-0.62, -0.95, 0.26], [1.35, 0.35, 0.18]];
// London as a model 4.5 wide, north away from us: rows of houses, the river, a dome, a clock tower, a bridge with two towers. A type of city, not a survey
const londonGeo = (night: boolean) => build(`lb-lon${night}`, () => {
  const C = night ? { g: "#1D2750", a: ["#3D4F8A", "#33447C", "#465A98"], b: ["#28366A", "#2D3C74"], w: "#7E9FE0", p: "#22345A", s: "#54689F" } : { g: "#DDE3D0", a: ["#FFFFFF", "#F8F3E8", "#FBF1E6"], b: ["#E9DCCB", "#DCD6CC"], w: "#86BEDC", p: "#BFD6AC", s: "#F3E8D2" };
  const o: Part[] = [{ g: new THREE.CylinderGeometry(2.3, 2.24, 0.1, 80), c: C.g, at: [0, -0.05, 0] }];
  for (let x = -2.2; x < 2.2; x += 0.04) { const m = Math.atan2(RIV(x + 0.04) - RIV(x), 0.04), half = Math.sqrt(Math.max(0, 2.28 * 2.28 - x * x)); if (Math.abs(RIV(x)) < half) o.push({ g: BX(0.062, 0.012, 0.17), c: C.w, at: [x, 0.006, RIV(x)], rot: [0, -m, 0] }); }
  for (const [x, z, r] of PARK) { o.push({ g: CY(r, 0.012, 30), c: C.p, at: [x, 0.006, z] }); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.8 * Math.sqrt((i + 0.5) / 9); o.push({ g: SP(1), c: night ? "#2C4568" : "#9FC08A", at: [x + q * Math.cos(a), 0.035, z + q * Math.sin(a)], s: [0.035, 0.04, 0.035] }); } }
  for (let i = -15; i <= 15; i++) for (let j = -19; j <= 19; j++) {
    const x = i * 0.146 + 0.03 * (random(`hx${i}|${j}`) - 0.5), z = j * 0.116, key = `${i}|${j}`;
    if (Math.hypot(x, z) > 2.18 || Math.abs(z - RIV(x)) < 0.135 || PARK.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.05) || random(`hs${key}`) < 0.04) continue;
    const h = 0.05 + 0.045 * random(`hh${key}`) + (Math.hypot(x - 0.1, z + 0.6) < 0.7 ? 0.05 : 0), a = 0.1 * (random(`ha${key}`) - 0.5), c = Math.floor(random(`hc${key}`) * 3);
    o.push({ g: BX(0.116, 1, 0.066), c: C.a[c], at: [x, h / 2, z], rot: [0, a, 0], s: [1, h, 1] }, { g: roofG(0.074, 0.12, 0.032), c: C.b[c % 2], at: [x, h, z], rot: [0, a + Math.PI / 2, 0] });
    if (random(`hk${key}`) > 0.5) o.push({ g: BX(0.014, 0.045, 0.014), c: C.b[0], at: [x + 0.035, h + 0.03, z] });
  }
  const dz = RIV(0.32) - 0.2, tz = RIV(-0.42) - 0.17, bz = RIV(0.98);
  o.push({ g: BX(0.24, 0.13, 0.16), c: C.s, at: [0.32, 0.065, dz] }, { g: CY(0.082, 0.07, 24), c: C.s, at: [0.32, 0.165, dz] }, { g: CY(0.092, 0.014, 24), c: C.b[0], at: [0.32, 0.2, dz] }, { g: SP(1), c: C.a[2], at: [0.32, 0.205, dz], s: [0.083, 0.086, 0.083] }, { g: CY(0.012, 0.03, 8), c: C.s, at: [0.32, 0.3, dz] }, { g: BX(0.004, 0.035, 0.004), c: C.s, at: [0.32, 0.33, dz] }, { g: BX(0.018, 0.004, 0.004), c: C.s, at: [0.32, 0.335, dz] });
  for (const s of [-1, 1]) o.push({ g: BX(0.045, 0.2, 0.045), c: C.s, at: [0.32 + s * 0.13, 0.1, dz + 0.07] }, { g: new THREE.ConeGeometry(0.03, 0.05, 4).rotateY(Math.PI / 4), c: C.b[0], at: [0.32 + s * 0.13, 0.225, dz + 0.07] });
  o.push({ g: BX(0.34, 0.12, 0.09), c: C.s, at: [-0.6, 0.06, tz] }, { g: BX(0.062, 0.44, 0.062), c: C.s, at: [-0.4, 0.22, tz] }, { g: BX(0.076, 0.08, 0.076), c: C.s, at: [-0.4, 0.42, tz] }, { g: new THREE.ConeGeometry(0.052, 0.13, 4).rotateY(Math.PI / 4), c: C.b[0], at: [-0.4, 0.525, tz] });
  for (const s of [-1, 1]) o.push({ g: BX(0.06, 0.24, 0.055), c: C.s, at: [0.98, 0.12, bz + s * 0.075] }, { g: new THREE.ConeGeometry(0.043, 0.08, 4).rotateY(Math.PI / 4), c: C.b[0], at: [0.98, 0.28, bz + s * 0.075] });
  o.push({ g: BX(0.035, 0.014, 0.42), c: C.s, at: [0.98, 0.05, bz] }, { g: BX(0.03, 0.02, 0.15), c: C.s, at: [0.98, 0.2, bz] }, { g: BX(0.03, 0.014, 0.4), c: C.s, at: [-0.16, 0.03, RIV(-0.16)] }, { g: BX(0.03, 0.014, 0.4), c: C.s, at: [-0.9, 0.03, RIV(-0.9)] });
  return o;
});
const NSKY: [string, string, string] = ["#4C62A4", "#25336E", "#10183C"];
const STARS = Array.from({ length: 90 }, (_, i) => ({ p: [(random(`sx${i}`) - 0.5) * 60, 6 + 34 * random(`sy${i}`), -70] as V3, r: 0.05 + 0.09 * random(`sr${i}`) }));
const flat = (c: string) => once(`lb-flat${c}`, () => new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false }));
const Moon: React.FC<{ at: V3; r: number }> = ({ at, r }) => <group position={at}><Ball at={[0, 0, 0]} r={[r, r, r * 0.3]} mat={flat("#FFF3CF")} shadow={false} />{[[-0.3, 0.25, 0.2], [0.25, -0.1, 0.26], [-0.1, -0.42, 0.15]].map(([x, y, q], i) => <Ball key={i} at={[x * r, y * r, r * 0.27]} r={[q * r, q * r, 0.03 * r]} mat={flat("#E8DAB0")} shadow={false} />)}</group>;
// a barrage balloon on its cable
const Balloon: React.FC<{ at: V3; s: number; t: number; yaw?: number; base?: number }> = ({ at, s, t, yaw = 0.4, base = -1 }) => { const m = clay("#A9B6D2", { rough: 0.55 }), y = at[1] + 0.08 * Math.sin(t * 0.8 + at[0]); return <><mesh position={[at[0], (base + y - 0.3 * s) / 2, at[2]]} scale={[0.012 * s, y - 0.3 * s - base, 0.012 * s]} geometry={CY(1, 1, 8)} material={clay("#7C8BB5")} /><group position={[at[0], y, at[2]]} rotation={[0, yaw, 0.06]} scale={s}><Fuse k="balloon"><Ball at={[0, 0, 0]} r={[0.95, 0.4, 0.4]} mat={m} />{[0, 2.1, 4.2].map((a) => <Ball key={a} at={[-0.78, 0.3 * Math.cos(a), 0.3 * Math.sin(a)]} r={[0.3, a ? 0.17 : 0.22, a ? 0.17 : 0.07]} mat={m} />)}</Fuse></group></>; };
const V1B: React.FC<{ at: V3; dir: V3; s: number; t: number }> = ({ at, dir, s, t }) => {
  const m = clay("#56646C", { rough: 0.45, env: 0.7 }), d = clay("#3F4B54", { rough: 0.45, env: 0.7 }), f = 0.8 + 0.2 * Math.sin(t * 47);
  return (
    <group position={at} quaternion={aimHand(dir, [0, 1, 0])} scale={s}>
      <Fuse k="v1">
      <group rotation={[Math.PI / 2, 0, 0]}><Lathe at={[0, 0, 0]} name="lb-v1" pts={[[0, -1.95], [0.08, -1.9], [0.17, -1.3], [0.265, -0.4], [0.28, 0.6], [0.24, 1.25], [0.13, 1.72], [0.05, 1.93], [0, 1.96]]} mat={m} /></group>
      <RBox at={[0, 0, 0.1]} size={[3.7, 0.08, 0.62]} r={0.035} mat={m} /><RBox at={[0, 0.04, -1.68]} size={[1.3, 0.05, 0.34]} r={0.02} mat={m} /><RBox at={[0, 0.34, -1.62]} size={[0.06, 0.62, 0.36]} r={0.025} mat={d} /><RBox at={[0, 0.38, -0.72]} size={[0.06, 0.42, 0.18]} r={0.02} mat={d} />
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0.66, -1.55]}><mesh material={d} castShadow><cylinderGeometry args={[0.2, 0.15, 2.05, 28]} /></mesh><mesh position={[0, 1.03, 0]} material={clay("#20262E")}><cylinderGeometry args={[0.16, 0.16, 0.02, 28]} /></mesh></group>
      </Fuse>
      <mesh position={[0, 0.66, -2.95]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, f, 1]} material={clay("#FFF3C4", { emissive: "#FFE08A", glow: 1.4, opacity: 0.85 })}><coneGeometry args={[0.13, 0.8, 20]} /></mesh>
      <Soft color="#FFE6A0" pts={[{ p: [0, 0.66, -2.8], r: 0.95 * f * s, a: 0.7 }, { p: [0, 0.66, -3.3], r: 0.65 * s, a: 0.45 }]} />
    </group>
  );
};
const NightS: React.FC<StudioProps> = (p) => <Studio at={[0, 1, 0]} area={3} floor={false} bg="#1B2658" light={1.7} ambient={0.62} shade={0.7} keyColor="#C9D8FF" keyDir={[3.4, 6, 4.4]} {...p} />;
const brickGeo = () => build("lb-brick", () => {
  const o: Part[] = [[-2.15, 1.5, 2.78, 5], [2.15, 1.5, 2.78, 5], [0, -0.25, 1.6, 1.5], [0, 3.2, 1.6, 1.66]].map(([x, y, w, h]): Part => ({ g: BX(w, h, 0.1), c: "#3A3350", at: [x, y, -0.08] })); // the wall round the window
  for (let r = 0; r < 44; r++) for (let i = 0; i < 24; i++) { const x = -2.9 + i * 0.245 + (r % 2 ? 0.12 : 0), y = -0.3 + r * 0.086; if (Math.abs(x) < 0.76 && y > 0.52 && y < 2.36) continue; o.push({ g: BX(0.232, 0.074, 0.05), c: hexMix("#6B5476", "#8A6A7E", random(`bk${r}|${i}`)), at: [x, y, -0.03] }); }
  o.push({ g: BX(1.66, 0.16, 0.2), c: "#B9B4D0", at: [0, 0.5, 0.02] }, { g: BX(1.7, 0.26, 0.1), c: "#B9B4D0", at: [0, 2.44, 0.0] });
  return o;
});
// a family at a lit window; the curtain closes, and the house is dark like all the others
const Blackout: React.FC<ShotP> = ({ t, T }) => {
  const c = smooth((t - T.war - 0.45) / 0.95), lit = 1 - 0.96 * c, cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.0, yaw: -0.24, pitch: 0.0 }, { at: T.target.start - 0.1, dur: 2.4, c: [0, 1.46, 0], h: 1.72, yaw: 0.03 }]), sky: V3 = [1.6, 4.2, 5];
  const mo: V3 = [-0.24, 0.02, -0.75], reach = lerp(0.1, 1, smooth((t - T.war - 0.1) / 0.5));
  return (
    <NightS view={cam} at={[0, 1.2, 0]} area={2.2} light={1.25} ambient={0.5}>
      <Built g={brickGeo()} />
      <RBox at={[0, 1.5, -1.6]} size={[3, 3, 0.05]} mat={clay("#E3B98A", { emissive: "#D99A5A", glow: r10(0.35 * lit) })} /><RBox at={[0, 0.4, -0.9]} size={[2.4, 0.05, 1.5]} mat={clay("#8A6246")} /><RBox at={[0.42, 1.9, -1.55]} size={[0.42, 0.34, 0.03]} r={0.01} mat={clay("#F6E7C8")} /><RBox at={[0.42, 1.9, -1.53]} size={[0.32, 0.24, 0.03]} r={0.01} mat={clay("#7FA8A0")} />
      <LampG at={[-0.42, 2.1, -1.1]} up={0.6} /><pointLight intensity={0} /><pointLight position={[0, 2.0, -0.45]} color="#FFCF8A" intensity={6 * lit} distance={3.4} decay={1.3} />
      <Pn t={t} seed={4} at={mo} yaw={0.12} look={{ top: "#8F6FA6", hair: "#5A3A2A", style: "bob", logo: false }} aim={sky} pose={{ arms: [{ to: [-0.4 + 0.12 * c, 1.52, 0.33], pole: [-1, -0.6, 0] }, { to: [lerp(0.2, 0.33, reach), lerp(1.16, 1.0, reach), 0.24], pole: [1, -0.8, 0] }], face: { smile: -0.55, worry: 0.75, brow: 0.5 } }} hands={[{ i: 0, dir: [-0.2, 1, 0.3], up: [0, -0.2, 1], pose: "fist" }, { i: 1, dir: [0.3, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }]} />
      <Pn t={t} seed={5} at={[0.3, 0.44, -0.62]} yaw={-0.08} scale={0.62} look={{ top: "#7FB3A0", hair: "#B5803F", style: "curly", logo: false }} aim={sky} pose={{ arms: [{ to: [-0.1, 1.05, 0.26], pole: [-1, -0.8, 0] }, { to: [0.13, 1.08, 0.24], pole: [1, -0.8, 0] }], face: { open: 0.35, worry: 0.6, brow: 0.7 } }} hands={[{ i: 0, dir: [0.6, 0.3, 0.6], up: [-0.4, 0.2, 1] }, { i: 1, dir: [-0.6, 0.3, 0.6], up: [0.4, 0.2, 1] }]}>
        <group position={[0.02, 1.08, 0.36]} scale={0.9}><Fuse k="teddy"><Ball at={[0, 0, 0]} r={[0.085, 0.1, 0.075]} mat={clay("#B98A5A", { rough: 1 })} /><Ball at={[0, 0.13, 0.01]} r={0.075} mat={clay("#C99A68", { rough: 1 })} />{[-1, 1].map((s) => <group key={s}><Ball at={[s * 0.055, 0.19, 0]} r={0.028} mat={clay("#B98A5A", { rough: 1 })} /><Ball at={[s * 0.026, 0.145, 0.072]} r={0.009} mat={gloss("#2B2530")} /></group>)}<Ball at={[0, 0.115, 0.078]} r={0.013} mat={gloss("#2B2530")} /></Fuse></group>
      </Pn>
      {/* the sash window with its paper strips, and the curtain on its inside */}
      <Curtains at={[0, 2.36, -0.17]} w={1.5} h={1.86} open={1 - c} c="#20263F" folds={6} />
      <Fuse k="sash">{[[0, 2.33, 1.56, 0.07], [0, 0.6, 1.56, 0.07], [-0.75, 1.46, 0.07, 1.8], [0.75, 1.46, 0.07, 1.8], [0, 1.46, 0.045, 1.74], [0, 1.2, 1.5, 0.05]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.0]} size={[w, h, 0.07]} r={0.012} mat={clay("#E8E4F2")} />)}</Fuse>
      <Shaft a={[2.6, -1.4, -5]} b={[lerp(-2.4, 1.2, smooth((t - T.target.start) / 2.4)), 9, -7]} r={1.1} k={0.8} />
    </NightS>
  );
};
// over the roofs
const CITYN: { p: V3; s: number } = { p: [0, -0.55, -24], s: 8 };
const FarCity: React.FC = () => <group position={CITYN.p} scale={CITYN.s}><Built g={londonGeo(true)} mat={painted(0.8, { emissive: "#2A3A78", glow: 0.18 })} shadow={false} /></group>;
// two of the beams find `aim`; they pass behind it (the point is moved away from the camera on the same line of sight), so what they hold stays dark before the light
const Lights: React.FC<{ t: number; k?: number; aim?: V3; aimK?: number; from?: V3 }> = ({ t, k = 1, aim, aimK = 0, from = [0, 0, 10] }) => <>{[[-7.5, -15, 0.3], [6.4, -17, 1.7], [-2.2, -27, 3.1], [9.5, -30, 4.4]].map(([x, z, o], i) => {
  const f: V3 = [x + 10 * Math.sin(t * 0.35 + o), 20, z - 3], q = aim ? (-19 - from[2]) / Math.min(-1, aim[2] - from[2]) : 1, far: V3 = aim ? [from[0] + (aim[0] - from[0]) * q, from[1] + (aim[1] - from[1]) * q, -19] : f, long: V3 = [x + (far[0] - x) * 1.7, -0.5 + (far[1] + 0.5) * 1.7, z + (far[2] - z) * 1.7];
  return <Shaft key={i} a={[x, -0.5, z]} b={aim && i < 2 ? mix3(f, long, aimK) : f} r={aim && i < 2 ? lerp(1.9, 2.6, aimK) : 1.9} k={k * (i < 2 ? 1.25 : 0.8)} />;
})}</>;
const Brodie: React.FC<{ c?: string }> = ({ c = "#5E6A5A" }) => <group position={[0, 0.115, -0.01]} rotation={[-0.16, 0, 0]}><Lathe at={[0, 0, 0]} name="lb-helm" pts={[[0.31, 0], [0.315, 0.012], [0.225, 0.04], [0.205, 0.09], [0.13, 0.145], [0, 0.16]]} mat={clay(c, { rough: 0.55, side: THREE.DoubleSide })} /></group>;
const Overhead: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.ger - 0.75, u = clamp01((t - t0) / (T.city - t0 + 0.25)), path = once("lb-path", () => new THREE.CatmullRomCurve3([[9, 5.4, -40], [5.2, 4.6, -20], [1.4, 3.05, -4], [-0.6, 2.95, -1.2], [-4.4, 3.5, 1.4]].map((q) => new THREE.Vector3(...(q as V3))))), P = path.getPoint(u), D = path.getTangent(u), p: V3 = [P.x, P.y, P.z];
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.95, 0], h: 3.6, yaw: 0.08, pitch: -0.045 }, { at: T.lon - 0.2, dur: 4.2, c: [0, 1.95, 0], h: 3.3, yaw: -0.08, pitch: -0.05 }]), at: V3 = [-0.86, 0.16, 0.5];
  return (
    <>
      <NightS view={cam} at={[0, 1.4, 0]} area={3.4} fog={[8, 62]} fogColor="#33468A">
        <Sky c={NSKY} /><Swarm shadow={false} mat={flat("#DCE6FF")} pts={STARS} /><Moon at={[13, 22, -72]} r={2.1} />
        <FarCity /><Lights t={t} aim={p} from={cam.pos} aimK={smooth((t - T.ger) / 0.7)} />
        <Balloon at={[4.6, 5.6, -19]} s={1.5} t={t} /><Balloon at={[-5.2, 6.4, -26]} s={1.5} t={t} yaw={-0.5} /><Balloon at={[0.6, 7.4, -34]} s={1.4} t={t} yaw={0.2} />
        {/* our roof: a wall of sandbags, a chimney, a fire watcher */}
        <Fuse k="ourroof">
        <RBox at={[0, 0.0, 0.2]} size={[8, 0.3, 2.4]} mat={clay("#3A4470", { rough: 0.95 })} />
        <group position={[1.02, 0, -0.1]}><RBox at={[0, 0.62, 0]} size={[0.74, 1.1, 0.5]} r={0.03} mat={clay("#5E5580", { rough: 0.95 })} /><RBox at={[0, 1.2, 0]} size={[0.86, 0.12, 0.6]} r={0.03} mat={clay("#7A72A0")} />{[-0.22, 0, 0.22].map((x) => <Lathe key={x} at={[x, 1.26, 0]} name="lb-pot" pts={[[0.085, 0], [0.09, 0.02], [0.07, 0.24], [0.085, 0.27], [0.06, 0.28], [0, 0.2]]} mat={clay("#8E7A9A")} />)}</group>
        {[0, 1, 2].flatMap((r) => Array.from({ length: 4 }, (_, i) => <Ball key={`${r}${i}`} at={[-1.75 + i * 0.36 + (r % 2 ? 0.17 : 0), 0.24 + r * 0.155, 0.02]} r={[0.2, 0.095, 0.15]} mat={clay(["#8D86A8", "#7D779B", "#9A93B2"][(i + r) % 3], { rough: 1 })} />))}
        </Fuse>
        <Pn t={t} seed={6} at={at} yaw={0.75 - 0.9 * smooth((u - 0.45) / 0.5)} aim={u > 0.02 ? p : [4, 6, -14]} hs={0.75} look={{ top: "#51628F", legs: "#3A4468", hair: "#4A3428", style: "short", logo: false, shoes: "#2B2530" }} onHead={<Brodie />} onTorso={<Jacket c="#46557F" shirt="#51628F" tie="#51628F" />}
          pose={{ lean: -0.06, arms: [{ to: [-0.1, 1.12, 0.3], pole: [-1, -0.9, 0] }, { to: [0.12, 1.13, 0.3], pole: [1, -0.9, 0] }], face: { open: 0.3 * smooth((t - T.v1 + 0.3) / 0.3), smile: -0.5, worry: 0.6, brow: 0.6 } }} hands={[{ i: 0, dir: [0.4, 0.3, 0.8], up: [-0.5, 0.6, 0.2], pose: "fist" }, { i: 1, dir: [-0.4, 0.3, 0.8], up: [0.5, 0.6, 0.2], pose: "fist" }]}>
          <Fuse k="bino">{[-1, 1].map((s) => <mesh key={s} position={[s * 0.05, 1.17, 0.41]} rotation={[Math.PI / 2 - 0.35, 0, 0]} material={gloss("#23283A")} castShadow><cylinderGeometry args={[0.043, 0.032, 0.17, 24]} /></mesh>)}</Fuse>
        </Pn>
        {u > 0.001 && u < 1 ? <V1B at={p} dir={[D.x, D.y, D.z]} s={0.56} t={t} /> : null}
      </NightS>
      <Tag x={540} y={236} on={io(t, T.v1 - 0.08, T.city - 0.1)} size={62}>«ֆաու-1»</Tag>
      <Note on={pop(t, T.lon)} x={790} >նկարազարդում</Note>
    </>
  );
};
const fieldGeo = () => build("lb-field", () => { const o: Part[] = [{ g: CY(9, 0.06, 60), c: "#1B2852", at: [0, 0, 0] }]; for (let i = 0; i < 190; i++) { const a = random(`fa${i}`) * 6.283, d = 2.7 + 5.6 * Math.sqrt(random(`fr${i}`)); o.push({ g: BX(1, 0.02, 1), c: ["#223566", "#1D3158", "#294070", "#203A5C"][i % 4], at: [d * Math.cos(a), 0.034 + 0.0004 * i, d * Math.sin(a)], rot: [0, random(`fo${i}`) * 3, 0], s: [0.5 + 0.7 * random(`fw${i}`), 1, 0.35 + 0.5 * random(`fd${i}`)] }); } for (let i = 0; i < 70; i++) { const a = random(`fta${i}`) * 6.283, d = 2.6 + 3.6 * random(`ftr${i}`); o.push({ g: SP(1), c: "#1A3450", at: [d * Math.cos(a), 0.09, d * Math.sin(a)], s: [0.07, 0.07, 0.07] }); } return o; });
// the whole city from above: the ring closes round all of it
const Whole0: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.city - 0.15) / 1.0), u = clamp01((t - T.city + 0.15) / 2.6), cam = shotAt(t, [{ at: 0, c: [0, 0, 0.05], h: 5.6, yaw: -0.5, pitch: 0.72 }, { at: T.city - 0.2, dur: 2.5, c: [0, 0, 0.05], h: 5.0, yaw: -0.12, pitch: 0.92 }]);
  return (
    <>
      <NightS view={cam} at={[0, 0, 0]} area={3} bg="#121A40" light={2.0}>
        <Built g={londonGeo(true)} mat={painted(0.8, { emissive: "#3A4E9A", glow: 0.34 })} />
        <group position={[0, -0.13, 0]}><Built g={fieldGeo()} mat={painted(1, { emissive: "#1B2A60", glow: 0.25 })} /></group><V1B at={[lerp(2.6, 0.75, u), lerp(1.3, 1.05, u), lerp(2.3, 0.75, u)]} dir={[-1.85, -0.25, -1.55]} s={0.2} t={t} />
        <Sight at={[0, 0.62, 0]} r={lerp(4.2, 2.05, k)} turn={0.9 * (1 - k)} w={0.026} />
        {[[-1.5, 0.9, 0], [1.6, 0.5, 2], [0.2, -1.5, 4]].map(([x, z, o], i) => <Shaft key={i} a={[x, 0.05, z]} b={[x + 1.3 * Math.sin(t * 0.7 + o), 3.4, z + 0.8 * Math.cos(t * 0.6 + o)]} r={0.3} k={1.3} />)}
        <Balloon at={[-1.0, 0.75, 0.1]} s={0.17} t={t} base={0} /><Balloon at={[1.1, 0.8, 1.0]} s={0.17} t={t} base={0} /><Balloon at={[0.2, 0.75, -1.2]} s={0.17} t={t} base={0} />
      </NightS>
      <Tag x={540} y={236} on={pop(t, T.city)} size={60}>Լոնդոն</Tag>
      <Note on={1} x={790} >նկարազարդում</Note>
    </>
  );
};

// ================================================================ the shelter: a tiled station tunnel at night
const tunnelGeo = () => build("lb-tunnel", () => {
  const o: Part[] = [];
  for (let j = 0; j < 17; j++) for (let i = 0; i < 40; i++) {
    const s = j * 0.2 + 0.1, a = Math.max(0, (s - 1.5) / 1.7), y = s < 1.5 ? s : 1.5 + 1.7 * Math.sin(a), z = -1.3 + (s < 1.5 ? 0 : 1.7 * (1 - Math.cos(a)));
    o.push({ g: BX(0.29, 0.19, 0.03), c: j === 5 || j === 6 ? hexMix("#4F9384", "#5FA595", random(`tu${i}|${j}`)) : hexMix("#E9E2CB", "#D8D9C4", random(`tv${i}|${j}`)), at: [-5.85 + i * 0.3 + (j % 2 ? 0.15 : 0), y, z], rot: [a, 0, 0] });
  }
  for (let i = -14; i < 14; i++) for (let j = 0; j < 12; j++) o.push({ g: BX(0.294, 0.06, 0.294), c: (i + j) % 2 ? "#D9D2BE" : "#7E9A95", at: [i * 0.3 + 0.15, -0.03, -1.15 + j * 0.3] });
  o.push({ g: BX(12, 4, 0.05), c: "#8A8E86", at: [0, 1, -1.36] });
  return o;
});
const MAPW = 1.26, MAPH = 0.98, MAPAT: V3 = [0.06, 1.62, -1.24];
const DOTS: [number, number][] = (() => { const out: [number, number][] = []; const g = (cx: number, cy: number, s: number, n: number, k: string) => { for (let i = 0; i < n; i++) { const a = random(`${k}a${i}`) * 6.28, r = s * Math.sqrt(random(`${k}r${i}`)); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.9]); } }; g(-0.33, 0.2, 0.09, 8, "ca"); g(0.3, -0.05, 0.1, 9, "cb"); g(-0.12, -0.26, 0.085, 7, "cc"); for (let i = 0; i < 26; i++) out.push([(random(`dx${i}`) - 0.5) * 1.08, (random(`dy${i}`) - 0.5) * 0.78]); return out; })();
const CLUS: [number, number, number][] = [[-0.33, 0.2, 0.15], [0.3, -0.05, 0.155], [-0.12, -0.26, 0.14]];
const mapMat = () => canvasMat("lb-map", 1024, 796, (g) => {
  g.fillStyle = "#F3EAD2"; g.fillRect(0, 0, 1024, 796); g.strokeStyle = "#D8CBAA"; g.lineWidth = 5;
  for (let i = 0; i < 26; i++) { g.beginPath(); const y = 796 * random(`my${i}`), x = 1024 * random(`mx${i}`); if (i % 2) { g.moveTo(0, y); g.lineTo(1024, y + 260 * (random(`mk${i}`) - 0.5)); } else { g.moveTo(x, 0); g.lineTo(x + 260 * (random(`ml${i}`) - 0.5), 796); } g.stroke(); }
  g.strokeStyle = "#9CC3D6"; g.lineWidth = 44; g.lineCap = "round"; g.beginPath(); g.moveTo(-20, 300); g.bezierCurveTo(200, 200, 260, 460, 430, 380); g.bezierCurveTo(600, 290, 640, 480, 760, 400); g.bezierCurveTo(860, 330, 920, 420, 1050, 360); g.stroke();
  g.fillStyle = "#6E6350"; g.font = "850 66px NotoArm"; g.textAlign = "left"; g.fillText("Լոնդոն", 46, 96);
});
const MapDots: React.FC = () => { const m = useInst(white("dot", () => new THREE.SphereGeometry(1, 18, 14)), painted(0.28, { coat: 0.7, env: 0.9, tint: HIT }), DOTS.length), M = new THREE.Matrix4(); DOTS.forEach(([x, y], i) => { m.setColorAt(i, WHITE); m.setMatrixAt(i, M.makeScale(0.0165, 0.0165, 0.0165).setPosition(x, y, 0.025)); }); m.instanceMatrix.needsUpdate = true; return <primitive object={m} />; };
const Flat2: React.FC<{ c: string }> = ({ c }) => <Fuse k={`Flat2${c}`}><group position={[0, 0.13, 0.0]} rotation={[-0.06, 0, 0]}><Ball at={[0, 0.02, -0.01]} r={[0.245, 0.09, 0.25]} mat={clay(c, { rough: 0.95 })} /><Ball at={[0, -0.02, 0.2]} r={[0.15, 0.02, 0.1]} rot={[0.3, 0, 0]} mat={clay(c, { rough: 0.95 })} /></group></Fuse>;
const Kerchief: React.FC<{ c: string }> = ({ c }) => <Fuse k={`kerch${c}`}><mesh rotation={[-0.62, 0, 0]} position={[0, 0.0, -0.012]} geometry={once("lb-ker", () => new THREE.SphereGeometry(0.236, 36, 20, 0, Math.PI * 2, 0, 1.62))} material={clay(c, { rough: 0.95, side: THREE.DoubleSide })} castShadow /><Ball at={[0, -0.205, 0.1]} r={[0.05, 0.03, 0.035]} mat={clay(c, { rough: 0.95 })} />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.02, -0.21, 0.11]} b={[s * 0.07, -0.29, 0.13]} r={0.022} r2={0.012} mat={clay(c, { rough: 0.95 })} />)}</Fuse>;
const KID: ToyLook = { top: "#7FB3A0", hair: "#B5803F", style: "curly", logo: false, legs: "#6B6F8A", shoes: "#5A4030" }, KAT: V3 = [-0.3, 0, 0.12], KS = 0.68;
const kidPose = (tip: number, face: ToyPose["face"]): ToyPose => ({ hip: -0.7, lean: 0.12, feet: [{ p: [-0.25, 0.02, 0.6], pitch: -1.0 }, { p: [0.25, 0.02, 0.6], pitch: -1.0 }], arms: [{ to: [-0.105, 0.55 + 0.05 * tip, 0.34], pole: [-1, -0.5, 0] }, { to: [0.105, 0.55 + 0.05 * tip, 0.34], pole: [1, -0.5, 0] }], face });
const Tin: React.FC<{ tip: number }> = ({ tip }) => <group position={[0, 0.58 + 0.05 * tip, 0.4]} rotation={[1.75 * tip, 0, 0]}><mesh material={metal("#8FA7C9", { rough: 0.35, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.095, 0.095, 0.14, 36, 1, true]} /></mesh><mesh position={[0, -0.065, 0]} material={metal("#8FA7C9")}><cylinderGeometry args={[0.095, 0.095, 0.012, 36]} /></mesh>{tip < 0.9 ? <mesh position={[0, 0.035 - 0.08 * tip, 0]} material={clay(HIT)}><cylinderGeometry args={[0.088, 0.088, 0.02, 30]} /></mesh> : null}</group>;
const btnGeo = () => once("lb-btn", () => new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.041, 0.006], [0.041, 0.013], [0.035, 0.016], [0.029, 0.011], [0, 0.011]].map(([x, y]) => new THREE.Vector2(x, y)), 28));
const tileOf = (x: number, z: number) => `${Math.floor(x / 0.3)}|${Math.floor((z + 1.3) / 0.3)}`, tileMid = (k: string): [number, number] => { const [i, j] = k.split("|").map(Number); return [(i + 0.5) * 0.3, -1.3 + (j + 0.5) * 0.3]; };
const { BTN, FULL, NONE } = (() => {
  for (let seed = 1; ; seed++) {
    const b = Array.from({ length: 23 }, (_, i) => ({ x: -0.88 + 1.75 * random(`bbx${i}|${seed}`), z: 0.82 + 0.86 * random(`bbz${i}|${seed}`), d: 0.75 * (i / 23) + 0.05 * random(`bbd${i}`), a: random(`bba${i}`) * 6 })), n = new Map<string, number>();
    b.forEach((q) => n.set(tileOf(q.x, q.z), (n.get(tileOf(q.x, q.z)) ?? 0) + 1));
    const clear = (k: string) => b.every((q) => { const [x, z] = tileMid(k); return tileOf(q.x, q.z) !== k || (Math.abs(q.x - x) < 0.105 && Math.abs(q.z - z) < 0.105); }) && b.every((q, i) => b.every((o, j) => j <= i || Math.hypot(o.x - q.x, o.z - q.z) > 0.1));
    const full = [...n].find(([k, c]) => c === 3 && clear(k) && Math.abs(tileMid(k)[0]) < 0.5 && tileMid(k)[1] < 1.5), none = ["-2|7", "1|7", "-1|7", "0|7", "2|7", "-3|7"].find((k) => !n.has(k) && full && Math.abs(tileMid(k)[0] - tileMid(full[0])[0]) > 0.5);
    if (full && none) return { BTN: b, FULL: full[0], NONE: none };
  }
})();
const Buttons: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => { const m = useInst(white("btn", btnGeo), painted(0.28, { coat: 0.7, env: 0.9, tint: HIT }), BTN.length), M = new THREE.Matrix4(), from: V3 = [KAT[0], 0.42, KAT[2] + 0.36];
  BTN.forEach((b, i) => { m.setColorAt(i, WHITE); const x = t - t0 - b.d, u = clamp01(x / 0.62), y = x < 0 ? 0 : u < 0.5 ? lerp(from[1], 0.045, (u / 0.5) ** 2) : 0.004 + 0.15 * Math.abs(Math.sin((u - 0.5) * 2 * Math.PI)) * (1 - u) * 1.4, k = 1 - (1 - u) ** 1.7; m.setMatrixAt(i, x < 0 ? ZERO : M.compose(new THREE.Vector3(lerp(from[0], b.x, k), y, lerp(from[2], b.z, k)), new THREE.Quaternion().setFromEuler(new THREE.Euler((1 - u) * 9 + b.a * (1 - u), b.a, (1 - u) * 5)), new THREE.Vector3(1.25, 1.25, 1.25))); });
  m.instanceMatrix.needsUpdate = true; return <primitive object={m} />; };
const GRAN: V3 = [0.56, 0, 0.02], OLD: V3 = [1.1, 0, -0.8], WOM: V3 = [-0.92, 0, -0.74];
const Shelter: React.FC<Omit<StudioProps, "children"> & { t: number; rings?: number; sight?: { k: number; x: number; y: number }; oldAim: V3; womAim: V3; kidAim: V3; granAim: V3; faces: ToyPose["face"][]; tip?: number; hand?: V3; solo?: boolean; children?: React.ReactNode }> = ({ t, rings = 0, sight, oldAim, womAim, kidAim, granAim, faces, tip = 0, hand, solo, children, ...p }) => {
  const h = own(OLD, -0.55, hand ?? [MAPAT[0] + 0.42, 1.5, -1.12]), warm = clay("#FFF0C8", { emissive: "#FFDF9A", glow: 1.3 });
  return (
    <Studio at={[0, 1, -0.3]} area={2.4} floor={false} bg="#3A3F3C" light={1.95} ambient={0.62} shade={0.8} keyColor="#FFE2B0" keyDir={[-1.4, 5.4, 4.2]} {...p}>
      <Built g={tunnelGeo()} mat={painted(0.45, { coat: 0.3 })} />
      <Fuse k="shlamps">{[-1.5, 1.7].map((x) => <group key={x} position={[x, 2.62, -0.55]}><Ball at={[0, 0, 0]} r={[0.14, 0.12, 0.14]} mat={warm} shadow={false} /><RBox at={[0, 0.14, 0]} size={[0.16, 0.08, 0.16]} r={0.02} mat={clay("#3F4A4A")} /></group>)}</Fuse><Soft color="#FFDF9A" pts={[-1.5, 1.7].map((x) => ({ p: [x, 2.62, -0.5] as V3, r: 0.8, a: 0.5 }))} />
      {/* the map with its pins */}
      <group position={MAPAT}><RBox at={[0, 0, -0.02]} size={[MAPW + 0.09, MAPH + 0.09, 0.04]} r={0.015} mat={clay("#7A5238")} /><mesh position={[0, 0, 0.006]} material={mapMat()} receiveShadow><planeGeometry args={[MAPW, MAPH]} /></mesh>
        <MapDots />
        {CLUS.map(([x, y, r], i) => <Tube key={i} name={`lb-chalk${i}`} pts={Array.from({ length: 15 }, (_, j) => { const a = 1.2 + (j / 14) * 6.5; return [x + r * Math.cos(a) * (1 + 0.03 * j / 14), y + r * Math.sin(a), 0.03] as V3; })} r={0.0095} to={clamp01(rings * 1.6 - i * 0.3)} mat={clay(LOOKH, { emissive: LOOKH, glow: 0.35 })} shadow={false} />)}
        {sight && sight.k > 0.03 ? <group position={[sight.x, sight.y, 0.09]} rotation={[Math.PI / 2, 0, 0]}><Sight at={[0, 0, 0]} r={0.17} k={sight.k} /></group> : null}
      </group>
      {solo ? null : <Pn t={t} seed={7} at={OLD} yaw={-0.55} aim={oldAim} look={{ top: "#6E7B63", legs: "#4E4A58", hair: "#C9C3BA", style: "short", logo: false, skin: "#F0C2A0", shoes: "#3A2A20" }} onHead={<><Flat2 c="#8A7A62" /><Moustache c="#D3CCC2" /></>} onTorso={<Jacket c="#5F6B55" shirt="#D9CDB0" tie="#6E7B63" />}
        pose={{ lean: 0.05, arms: [{ to: h, pole: [-1, -0.6, 0.2] }, { to: [0.16, 0.98, 0.2], pole: [1, -0.4, -0.5] }], face: faces[0] }} hands={[{ i: 0, dir: [-0.7, 0.35, -0.5], up: [-0.2, 0.7, 0.6], pose: "point" }, { i: 1, dir: [-0.5, -0.1, 0.8], up: [0.3, 1, 0.2], pose: "fist" }]} />}
      {solo ? null : <Pn t={t} seed={8} at={WOM} yaw={0.55} aim={womAim} look={{ top: "#8F6FA6", legs: "#5B5478", hair: "#5A3A2A", style: "bob", logo: false, shoes: "#3A2A20" }} onHead={<Kerchief c="#5FA595" />} pose={{ arms: [{ to: [-0.12, 1.05, 0.27], pole: [-1, -0.6, 0] }, { to: [0.1, 1.24, 0.25], pole: [0.9, -0.8, 0] }], face: faces[1] }} hands={[{ i: 0, dir: [0.9, 0.1, 0.3], up: [0, 0.6, 0.8], pose: "flat" }, { i: 1, dir: [-0.7, 0.7, 0], up: [0.4, 0.3, 1], pose: "flat" }]}><SkirtW c="#5B5478" /></Pn>}
      <RBox at={[GRAN[0], 0.17, GRAN[2] - 0.02]} size={[0.52, 0.34, 0.36]} r={0.04} mat={clay("#8A5D3E", { rough: 0.7 })} />
      <Pn t={t} seed={9} at={GRAN} yaw={-0.25} aim={granAim} look={{ top: "#5B78A8", legs: "#46506E", hair: "#D9D4CE", style: "bun", logo: false, skin: "#F3C8A8", shoes: "#3A2A20" }} onHead={<Specs />} pose={{ hip: -0.44, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.1, 0.68, 0.3], pole: [-1, -0.4, 0] }, { to: [0.11, 0.7, 0.29], pole: [1, -0.4, 0] }], face: faces[2] }} hands={[{ i: 0, dir: [0.7, -0.1, 0.6], up: [0, 1, 0.3] }, { i: 1, dir: [-0.7, -0.05, 0.6], up: [0, 1, 0.3] }]}>
        <group position={[0, 0.5, 0.2]} rotation={[0.12, 0, 0]}><Fuse k="plaid"><RBox at={[0, 0.03, 0.02]} size={[0.52, 0.1, 0.44]} r={0.05} mat={clay("#C7A66E", { rough: 1 })} /><RBox at={[0, -0.17, 0.22]} size={[0.5, 0.42, 0.07]} r={0.03} mat={clay("#C7A66E", { rough: 1 })} />{[-0.15, 0, 0.15].map((x) => <RBox key={x} at={[x, -0.17, 0.26]} size={[0.045, 0.42, 0.01]} r={0.004} mat={clay("#7C9A72", { rough: 1 })} shadow={false} />)}</Fuse></group></Pn>
      <Pn t={t} seed={5} at={KAT} yaw={0.05} scale={KS} aim={kidAim} look={KID} pose={kidPose(tip, faces[3])} hands={[{ i: 0, dir: [0.75, 0.1, 0.5], up: [-0.4, 0.5, 0.6] }, { i: 1, dir: [-0.75, 0.1, 0.5], up: [0.4, 0.5, 0.6] }]}><Tin tip={tip} /></Pn>
      {children}
    </Studio>
  );
};
const wp = (x: number, y: number): V3 => [MAPAT[0] + x, MAPAT[1] + y, MAPAT[2]];
const Noticed: React.FC<ShotP> = ({ t, T }) => {
  const r = ramp(t, T.noticed + 0.1, 1.9, (x) => x), g = clamp01(r * 1.6), i = Math.min(2, Math.floor(clamp01(r) * 2.4)), h = CLUS[i];
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.08, -0.4], h: 2.4, yaw: 0.2, pitch: 0.12 }, { at: T.folk - 0.2, dur: 3.2, c: [0.02, 1.2, -0.5], h: 2.05, yaw: -0.06, pitch: 0.08 }]);
  const a = 1.2 + 6.5 * clamp01(r * 1.6 - i * 0.3), hand: V3 = [MAPAT[0] + h[0] + h[2] * Math.cos(a) * 0.4 + 0.24, MAPAT[1] + h[1] + h[2] * Math.sin(a) * 0.5 - 0.03, -1.1];
  return (
    <>
      <Shelter t={t} view={cam} rings={r} oldAim={wp(h[0], h[1])} womAim={wp(h[0], h[1])} kidAim={[0.5, 1.5, -0.8]} granAim={[-0.1, 1.5, -1.1]} hand={mix3([0.62, 1.4, -1.1], hand, g)} faces={[{ smile: -0.4, worry: -0.3, brow: 0.1 }, { open: 0.3 * smooth((t - T.clus) / 0.3), worry: 0.8, brow: 0.6, smile: -0.5 }, { smile: -0.5, worry: 0.7, brow: 0.2 }, { smile: -0.1, worry: 0.3, brow: 0.6 }]} />
      <Note on={1} x={790}>նկարազարդում</Note>
    </>
  );
};
const Singled: React.FC<ShotP> = ({ t, T }) => {
  const s = T.sep - 0.15, a = smooth((t - T.places + 0.15) / 0.4), b = smooth((t - T.aimed + 0.1) / 0.45), p = mix3(mix3([CLUS[0][0], CLUS[0][1], 0], [CLUS[1][0], CLUS[1][1], 0], a), [CLUS[2][0], CLUS[2][1], 0], b);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.62, -1.1], h: 1.16, yaw: -0.38, pitch: 0.0 }, { at: s, dur: 2.4, c: [0.04, 1.56, -1.0], h: 1.72, yaw: -0.1, pitch: 0.03 }]), w = wp(p[0], p[1]);
  return (
    <>
      <Shelter t={t} view={cam} at={[0, 1.4, -0.9]} area={1.6} rings={1} sight={{ k: pop(t, s + 0.1), x: p[0], y: p[1] }} oldAim={t > T.aimed ? [WOM[0], 1.6, WOM[2]] : w} womAim={w} kidAim={w} granAim={w} hand={[0.72, 1.36, -1.12]} faces={[{ smile: -0.5, worry: -0.6, brow: -0.1 }, { smile: -0.6, worry: 0.9, brow: 0.5 }, { smile: -0.4, worry: 0.6 }, { brow: 0.5 }]} />
      <Note on={1} x={790}>նկարազարդում</Note>
    </>
  );
};
// the boy tips out his buttons: some tiles get three, others none
const ByChance: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.or + 0.25, tip = smooth((t - T.or + 0.1) / 0.45), cam = shotAt(t, [{ at: 0, c: [-0.05, 0.66, 0.2], h: 1.7, yaw: 0.36, pitch: 0.3 }, { at: T.or - 0.1, dur: 2.3, c: [0.05, 0.36, 0.66], h: 1.66, yaw: 0.04, pitch: 0.62 }]), f: V3 = [-0.1, 0, 1.35];
  return (
    <>
      <Shelter t={t} view={cam} at={[0, 0.4, 0.5]} area={1.7} rings={1} tip={tip} oldAim={f} womAim={f} kidAim={[0.15, 0.32, 2.4 + 0.3 * Math.sin(t * 2)]} solo granAim={f} faces={[{ brow: 0.8 }, { brow: 0.8 }, { smile: -0.1, brow: 0.9 }, { open: 0.45, brow: 0.8, worry: 0.2 }]}><Buttons t={t} t0={t0} />{[FULL, NONE].map((k, i) => { const q = pop(t, T.chance + 0.12 + 0.22 * i), [x, z] = tileMid(k); return q > 0.03 ? <group key={k} position={[x, 0.008, z]} scale={q}><Fuse k="tileframe">{[-1, 1].map((e) => <group key={e}><RBox at={[e * 0.15, 0, 0]} size={[0.026, 0.02, 0.326]} r={0.008} mat={clay(LOOKH, { emissive: LOOKH, glow: 0.4 })} /><RBox at={[0, 0, e * 0.15]} size={[0.326, 0.02, 0.026]} r={0.008} mat={clay(LOOKH, { emissive: LOOKH, glow: 0.4 })} /></group>)}</Fuse></group> : null; })}</Shelter>
      <Tag x={370} y={250} on={pop(t, T.chance - 0.1)} size={58} bg={ASK}>պատահակա՞ն</Tag>
    </>
  );
};

// ================================================================ study: the frame on the south, 576 squares, 537 pins
const LTAB: Tab = { at: [-0.06, 0.86, 0.1], tilt: 0.36, S: 1.56 }, LS = 0.335, FR = { x: 0.2, z: 0.28, s: 0.5 };
const Frame: React.FC<ShotP> = ({ t, T }) => {
  const d = smooth((t - T.chose + 0.35) / 0.75), y = lerp(0.42, 0.05, d), up = smooth((t - T.area + 0.35) / 0.55), at: V3 = [0.98, 0, 0.42], yaw = -1.12, brass = metal("#E2B64E", { rough: 0.28 }), lit = r10(clamp01(d * 1.2 - 0.2));
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.05, 0.05], h: 2.2, yaw: 0.3, pitch: 0.5 }, { at: T.study.start - 0.1, dur: 3.0, c: [0.06, 1.05, 0.08], h: 1.92, yaw: 0.0, pitch: 0.55 }, { at: T.area - 0.4, dur: 1.2, c: [0.12, 1.0, 0.18], h: 1.5, yaw: -0.12, pitch: 0.6 }]);
  const E = (z: number) => own(at, yaw, tabP(LTAB, FR.x + FR.s / 2 + 0.045, y + 0.05, FR.z + z)), fr = tabP(LTAB, FR.x, y, FR.z);
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={LTAB} felt="#6F8F86"><group position={[0, 0.02, 0]} scale={LS}><Built g={londonGeo(false)} /></group>
          <group position={[FR.x, y, FR.z]}><Fuse k="brass">{[-1, 1].map((s) => <group key={s}><RBox at={[(s * FR.s) / 2, 0, 0]} size={[0.035, 0.04, FR.s + 0.035]} r={0.01} mat={brass} /><RBox at={[0, 0, (s * FR.s) / 2]} size={[FR.s + 0.035, 0.04, 0.035]} r={0.01} mat={brass} /></group>)}</Fuse></group>
          {up > 0.02 ? <group position={[FR.x, 0.045 + 0.02 * up, FR.z]}><RBox at={[0, 0, 0]} size={[FR.s - 0.04, 0.012, FR.s - 0.04]} r={0.004} mat={clay(LOOKH, { emissive: LOOKH, glow: 0.12, opacity: Math.round(0.72 * up * 20) / 20 })} shadow={false} /></group> : null}
        </Board>
        <pointLight position={[fr[0], fr[1] + 0.5, fr[2] + 0.1]} color="#FFE3A0" intensity={1.0 * lit} distance={1.3} decay={1.4} />
        <Oper t={t} at={at} yaw={yaw} aim={fr} hs={0.5} pose={{ lean: 0.3, arms: [{ to: E(-0.13), pole: [-1, 0.1, -0.6] }, { to: E(0.17), pole: [1, 0.1, -0.6] }], face: { smile: -0.1, brow: 0.25, worry: 0.1 } }} hands={[{ i: 0, dir: [0.05, -0.55, 1], up: [0, 1, 0.5], pose: "open" }, { i: 1, dir: [-0.05, -0.55, 1], up: [0, 1, 0.5], pose: "open" }]} />
        <Anal t={t} at={[-0.42, 0, -0.92]} yaw={0.1} aim={fr} pose={{ lean: 0.12, arms: [{ to: [-0.2, 1.2, 0.27], pole: [-1, -0.4, -0.5] }, { to: [0.08, 1.3, 0.24], pole: [0.8, -1, 0.1] }], face: { smile: 0.0, brow: 0.4 } }} hands={[{ i: 0, dir: [0, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.25, 1, -0.05], up: [0.4, 0.1, 1], pose: "fist" }]} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, T.n144 - 0.05)} size={64} bg={LOOKH}>144 քառ. կմ</Tag>
      <Tag p={tabP(LTAB, FR.x, 0.06, FR.z + 0.36)} view={cam} dy={26} dx={-150} on={io(t, T.study.start + 0.35, T.n144 + 0.3)} size={44}>Հարավային Լոնդոն</Tag>
      <Note on={1} >սխեմա</Note>
    </>
  );
};
const EAGER: CrewP["faces"] = [{ smile: -0.1, brow: 0.5 }, { smile: -0.3, brow: 0.3, worry: -0.2 }, { smile: 0.1, brow: 0.5 }];
const CutLines: React.FC<{ p: number; a: (i: number) => number; b: (i: number) => number }> = ({ p, a, b }) => {
  const q = useInst(white("unit", () => new THREE.BoxGeometry(1, 1, 1)), painted(0.5, { env: 0.55, tint: "#FFBE0B", emissive: "#FFBE0B", glow: 0.12 }), 46), M = new THREE.Matrix4(), S = TAB.S, put = (i: number, k: number, x: number, z: number, sx: number, sz: number) => { q.setColorAt(i, WHITE); q.setMatrixAt(i, k > 0.02 ? M.makeScale(sx, 0.014, sz).setPosition(x, 0.007, z) : ZERO); };
  for (let i = 0; i < 23; i++) { const x = (i - 11) * p, u = a(i), v = b(i); put(i, u, x, (-S / 2) * (1 - u), 0.0095, S * u); put(23 + i, v, (-S / 2) * (1 - v), x, S * v, 0.0095); }
  q.instanceMatrix.needsUpdate = true; q.castShadow = false;
  return <primitive object={q} />;
};
const CutUp: React.FC<ShotP> = ({ t, T }) => {
  const p = TAB.S / N, k = smooth((t - T.cut - 0.75) / 0.4), B0 = tabM(TAB), line = (i: number, o: number) => smooth((t - T.cut + 0.14 - o - i * 0.014) / 0.32), off = 1 - ramp(t, T.n576 + 0.5, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0.02], h: 1.5, yaw: -0.5, pitch: 1.12 }, { at: T.cut + 0.25, dur: 0.95, c: [0, 1.25, -0.05], h: 2.02, yaw: -0.12, pitch: 0.47 }, { at: T.n576 + 0.45, dur: 2.2, c: [0, 1.23, -0.05], h: 1.95, yaw: 0.16, pitch: 0.42 }]);
  const wave = (c: Cell) => { const d = Math.hypot(c.c - 11.5, c.r - 11.5); return 1.5 * bump(t, T.n576 - 0.1 + d * 0.045, 0.55) + 0.7 * bump(t, T.equal + d * 0.04, 0.5); };
  return (
    <>
      <Ops t={t} view={cam} shades={t > T.cut + 1.0}>
        <Board T={TAB}>{off > 0.03 ? <CutLines p={p} a={(i) => line(i, 0) * off} b={(i) => line(i, 0.28) * off} /> : null}</Board>
        <Squares far bare put={(c) => onTab(B0, TAB, c, wave(c), lerp(1.045, 1, k))} />
        <Crew t={t} aim={tabP(TAB, 0.3 * Math.sin(t * 1.6), 0, 0.1)} faces={EAGER} point={null} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, T.n576 - 0.05)} size={64}>576 քառակուսի</Tag>
      <Note on={1} >սխեմա</Note>
    </>
  );
};
const PinsFall: React.FC<ShotP> = ({ t, T }) => {
  const a = T.them - 0.1, b = T.n537 + 1.25, B0 = tabM(TAB), at = (c: Cell, j: number) => lerp(a, b, FALL.get(`${c.i}|${j}`) ?? 0), n = Math.max(0, Math.min(537, Math.round(537 * clamp01((t - a - 0.28) / (b - a)))));
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.14, -0.1], h: 1.3, yaw: 0.52, pitch: 0.2 }, { at: a, dur: 2.9, c: [0, 1.22, -0.05], h: 1.95, yaw: -0.08, pitch: 0.46 }]);
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={TAB} />
        <Squares far put={(c) => onTab(B0, TAB, c)} pin={(c, j) => { const x = (t - at(c, j)) / 0.36; return x < 0 ? null : x < 1 ? (1.2 + 6.5 * Math.pow(c.r / 23, 1.6)) * (1 - x * x) : 0.1 * Math.max(0, bump(x, 1, 0.5)); }} />
        <Crew t={t} aim={tabP(TAB, 0.35 * Math.sin(t * 1.3), 0, 0.15)} faces={[{ smile: -0.5, worry: 0.6, brow: 0.2 }, { smile: -0.6, worry: 0.1 }, { smile: -0.4, worry: 0.45, brow: 0.3 }]} point={null} lean={0.1} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, T.them + 0.15)} size={64} bg="#FFD9DE" line={HIT}><span style={{ display: "inline-block", minWidth: 118, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{n}</span> հարված</Tag>
      <Note on={1} x={775} >տվյալների սխեմա</Note>
    </>
  );
};
// one square large on an easel, a tape along its edge
const tapeMat = () => canvasMat("lb-tape", 1024, 64, (g) => { g.fillStyle = "#FFD43B"; g.fillRect(0, 0, 1024, 64); g.fillStyle = "#2E2933"; for (let i = 0; i <= 50; i++) g.fillRect(4 + i * 20.2, 0, 4, i % 5 ? 20 : 38); });
const Tape: React.FC<{ at: V3; rot?: V3; len: number; w?: number }> = ({ at, rot, len, w = 0.05 }) => len <= 0.01 ? null : <group position={at} rotation={rot} scale={[len, 1, 1]}><RBox at={[0, 0, 0]} size={[1, w, 0.006]} r={0.002} mat={clay(LOOKH)} /><mesh position={[0, 0, 0.0045]} material={tapeMat()}><planeGeometry args={[1, w]} /></mesh></group>;
const Measure: React.FC<ShotP & { who?: "oper" | "anal"; t0: number; tk: number; tag: number; v?: number }> = ({ t, who = "oper", t0, tk, tag, v = 2 }) => {
  const k = smooth((t - tk) / 0.6), X = 0.78, s = 0.66, o: V3 = [0, 1.0, 0.22], top: V3 = [0, o[1] + 0.33 * Math.sin(X) + 0.035, o[2] - 0.33 * Math.cos(X) + 0.02], hw = lerp(0.06, 0.33, k), P = who === "oper" ? Oper : Anal, at: V3 = [0, 0, -0.48];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.28, 0], h: 1.42, yaw: who === "oper" ? -0.3 : 0.3, pitch: 0.2 }, { at: t0, dur: 2.6, c: [0, 1.27, 0], h: 1.22, yaw: who === "oper" ? 0.06 : 0.0, pitch: 0.24 }]), B0 = tabM(LOWT);
  return (
    <>
      <Ops t={t} view={cam} at={[0, 1, 0]} area={1.5}>
        <Board T={LOWT} /><Squares still={who} put={(c) => onTab(B0, LOWT, c)} bare={who === "oper"} />
        <Fuse k="easel"><RBox at={[0, 0.72, 0.17]} size={[0.5, 0.3, 0.3]} r={0.03} mat={clay("#7A5238")} /><group position={o} rotation={[X, 0, 0]}><RBox at={[0, -0.125, 0]} size={[0.74, 0.04, 0.74]} r={0.02} mat={clay("#7A5238")} /></group></Fuse><BigTile at={o} rot={[X, 0, 0]} s={s} v={v} />
        <P t={t} at={at} aim={who === "oper" && t < tk + 0.75 ? [hw, top[1], top[2]] : [0.1, 1.5, 5]} pose={{ lean: 0.08, arms: [{ to: [-hw - 0.02, top[1] - 0.0, top[2] - at[2] - 0.12], pole: [-1, -0.7, -0.2] }, { to: [hw + 0.02, top[1] - 0.0, top[2] - at[2] - 0.12], pole: [1, -0.7, -0.2] }], face: { smile: 0.4, brow: 0.45, blush: 0.25 } }} hands={[{ i: 0, dir: [0.35, 0.0, 1], up: [-0.8, 0.6, 0.2], pose: "fist" }, { i: 1, dir: [-0.35, 0.0, 1], up: [0.8, 0.6, 0.2], pose: "fist" }]} />
        <Tape at={[0, top[1], top[2]]} len={hw * 2} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, tag)} size={68} bg={LOOKH}>կողմը՝ 500 մ</Tag>
    </>
  );
};
const Side: React.FC<ShotP> = (p) => <Measure {...p} t0={p.T.each - 0.2} tk={p.T.side - 0.15} tag={p.T.n500 - 0.1} />;

// ================================================================ Yerevan: the same square on a district. 1 = 250 m, so the square is 2 x 2; houses of 5 to 9 floors to scale
const TUFF = ["#E6AE9E", "#DB9583", "#EBBBA8", "#D9A08C", "#EBD2B8"];
const districtGeo = () => build("lb-yer", () => {
  const o: Part[] = [{ g: BX(16, 0.08, 14), c: "#C9CDB4", at: [0, -0.04, -2] }];
  for (let i = -8; i <= 8; i++) o.push({ g: BX(0.09, 0.006, 14), c: "#8F8D9C", at: [i, 0.003, -2] }); // a street every 250 m
  for (let j = -9; j <= 5; j++) o.push({ g: BX(16, 0.0065, 0.09), c: "#8F8D9C", at: [0, 0.003, j] });
  for (let i = -8; i < 8; i++) for (let j = -9; j < 5; j++) {
    const X = i + 0.5, Z = j + 0.5, k = `${i}|${j}`, near = Math.abs(i + 0.5) < 3 && j > -4 && j < 3 ? 1 : 0, c = TUFF[Math.floor(random(`yc${k}`) * 5)], kind = Math.floor(random(`yk${k}`) * 4), H5 = 0.064, H9 = 0.115;
    const house = (x: number, z: number, w: number, d: number, h: number, col = c) => { o.push({ g: BX(1, 1, 1), c: col, at: [X + x, h / 2, Z + z], s: [w, h, d] }, { g: BX(1, 1, 1), c: "#F3E4D4", at: [X + x, h, Z + z], s: [w + 0.012, 0.008, d + 0.012] }); const fl = Math.round(h / 0.0128), alongX = w > d; for (let f = 1; f < fl; f++) o.push({ g: BX(1, 1, 1), c: "#7C8FA8", at: [X + x, f * (h / fl) + 0.001, Z + z], s: alongX ? [w * 0.94, 0.0045, d + 0.003] : [w + 0.003, 0.0045, d * 0.94] }); };
    if (kind === 0) { house(0, -0.36, 0.72, 0.075, H5); house(0, 0.36, 0.72, 0.075, H5); house(-0.36, 0, 0.075, 0.5, H5); house(0.36, 0.02, 0.075, 0.42, H9); }
    if (kind === 1) for (const q of [-0.32, 0, 0.32]) house(0, q, 0.66, 0.075, q ? H5 : H9);
    if (kind === 2) { house(-0.3, -0.05, 0.075, 0.66, H9); house(0.02, 0.02, 0.075, 0.6, H5); house(0.33, -0.02, 0.075, 0.7, H5); }
    if (kind === 3) { house(-0.22, -0.32, 0.36, 0.09, H9); house(0.3, -0.3, 0.1, 0.1, 0.17, "#EBD2B8"); house(-0.2, 0.34, 0.44, 0.075, H5); house(0.36, 0.2, 0.075, 0.4, H5); o.push({ g: BX(0.36, 0.006, 0.3), c: "#9CC46A", at: [X, 0.004, Z + 0.02] }); }
    for (let q = 0; q < 9; q++) { const a = random(`ta${k}${q}`) * 6.28, r = 0.09 + 0.14 * random(`tr${k}${q}`), x = X + r * Math.cos(a), z = Z + r * Math.sin(a); o.push({ g: bush(near), c: ["#6FA653", "#5B9548", "#86B863"][q % 3], at: [x, 0.03, z], s: [0.03, 0.034, 0.03] }); }
    for (let q = 0; q < 5; q++) o.push({ g: bush(near), c: "#6FA653", at: [X - 0.4 + q * 0.2, 0.026, Z - 0.435], s: [0.022, 0.026, 0.022] });
  }
  return o;
});
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const OurDistrict: React.FC<ShotP> = ({ t, T }) => {
  const q = smooth((t - T.dist - 0.1) / 0.5), cam = shotAt(t, [{ at: 0, c: [0.05, 1.34, 0], h: 1.5, yaw: 0.16, pitch: 0.05 }, { at: T.yer - 0.2, dur: 2.6, c: [0, 1.36, 0], h: 1.62, yaw: -0.05, pitch: 0.06 }]), X = 0.95, c: V3 = [0.0, 1.16, 0.33];
  // he holds the square from below, his fingers behind it
  const a = 0.3 * q, cs = Math.cos(a), sn = Math.sin(a), turn = (v: V3): V3 => [v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs], upv: V3 = [0, Math.sin(X), -Math.cos(X)], hand = (e: number): V3 => turn([c[0] + e * 0.16, c[1] - upv[1] * 0.27 - Math.cos(X) * 0.08, c[2] - upv[2] * 0.27 - Math.sin(X) * 0.08]);
  const pose: ToyPose = { twist: 0.3 * q, arms: [{ to: hand(-1), pole: [-1, -0.5, -0.4] }, { to: hand(1), pole: [1, -0.5, -0.4] }], face: { smile: 0.55, brow: 0.45 * q, blush: 0.5 } };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2} floor={false} bg="#D6EAF4" light={2.5} ambient={0.8} shade={0.75} keyDir={[-2.6, 5.4, 4.4]} fog={[26, 120]} fogColor="#DCEBF1">
        <Sky c={["#EAF3F5", "#BFDDF0", "#8FC0E6"]} /><Ararat at={[-1.5, -2.2, -96]} s={0.52} />
        <group position={[0, -1.75, -30]} scale={7}><Built g={districtGeo()} shadow={false} /></group>
        {/* the balcony */}
        <Fuse k="balcony"><RBox at={[0, -0.04, -0.1]} size={[5, 0.08, 1.4]} mat={clay("#D8C3AE")} /><RBox at={[0, 0.98, -0.52]} size={[5, 0.055, 0.1]} r={0.02} mat={clay("#9A6A48", { rough: 0.6 })} />{Array.from({ length: 21 }, (_, i) => <Seg key={i} a={[-2 + i * 0.2, 0, -0.52]} b={[-2 + i * 0.2, 0.96, -0.52]} r={0.011} mat={clay("#3E4A57")} />)}
        {[-0.82, 0.92].map((x, i) => <group key={x} position={[x, 1.0, -0.5]}><Lathe at={[0, 0, 0]} name="lb-pt" pts={[[0, 0], [0.075, 0], [0.1, 0.14], [0.09, 0.14], [0, 0.12]]} mat={clay("#C9765A")} />{Array.from({ length: 9 }, (_, j) => { const b = j * 2.4, r = 0.05 + 0.03 * (j % 3); return <Ball key={j} at={[r * 1.6 * Math.cos(b), 0.17 + 0.035 * (j % 3), r * 1.4 * Math.sin(b)]} r={[0.05, 0.035, 0.05]} mat={clay((i + j) % 2 ? "#5FA04A" : "#7DB862")} />; })}</group>)}</Fuse>
        <Pn t={t} look={HERO} seed={1} pose={pose} aim={q > 0.4 ? [0.1, 1.45, 6] : [0, 1.1, 0.4]} hands={[-1, 1].map((e, i) => ({ i: i as 0 | 1, dir: turn([-0.1 * e, upv[1], upv[2]]), up: turn([0, -Math.cos(X), -Math.sin(X)]), pose: "flat" as const }))} />
        <group rotation={[0, a, 0]}><BigTile at={c} rot={[X, 0, 0]} s={0.46} v={1} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dist - 0.1)} size={60} bg="#CFEDE4">քո թաղամասը</Tag>
    </>
  );
};
const CARS = Array.from({ length: 26 }, (_, i) => ({ x: Math.floor(random(`cx${i}`) * 7) - 3, z: random(`cz${i}`) * 8, v: 0.1 + 0.12 * random(`cv${i}`), along: i % 2, c: ["#FFFFFF", "#5B8DBE", "#4A4F5A", "#E9C46A"][i % 4] }));
const Cars: React.FC<{ t: number }> = ({ t }) => { const m = useInst(white("car", () => new RoundedBoxGeometry(0.02, 0.018, 0.045, 1, 0.005)), painted(0.62, { env: 0.55 }), CARS.length), M = new THREE.Matrix4(), C = new THREE.Color();
  CARS.forEach((c, i) => { const q = ((c.z + t * c.v) % 8) - 5; m.setMatrixAt(i, c.along ? M.makeTranslation(c.x + 0.022, 0.014, q) : M.makeRotationY(Math.PI / 2).setPosition(q + 1, 0.014, c.x + 0.022)); m.setColorAt(i, C.set(c.c)); });
  m.instanceMatrix.needsUpdate = true; return <primitive object={m} />; };
const Laid: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.that - 0.15), a = smooth((t - T.long + 0.15) / 0.55), b = smooth((t - T.wide + 0.2) / 0.45), y = lerp(1.2, 0.02, smooth((t - T.that + 0.2) / 0.55)), g = clay(LOOKH, { emissive: LOOKH, glow: 0.45 });
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0.1], h: 3.7, yaw: -0.3, pitch: 0.46 }, { at: T.imag, dur: 3.6, c: [0, 0.02, 0.1], h: 3.1, yaw: 0.02, pitch: 0.6 }]);
  // the viewer at the rail in front, from behind
  const P = new THREE.Vector3(...cam.pos), F = new THREE.Vector3(...cam.look).sub(P).normalize(), R = new THREE.Vector3().crossVectors(F, YU).normalize(), U = new THREE.Vector3().crossVectors(R, F), D = 5.2, s = 0.6, h: V3 = (() => { const q = P.clone().addScaledVector(F, D).addScaledVector(R, -0.34).addScaledVector(U, -1.04); return [q.x, q.y, q.z]; })(), yw = Math.atan2(F.x, F.z) + 0.25;
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={3} floor={false} bg="#D6EAF4" light={2.7} ambient={0.6} shade={0.9} keyDir={[-4, 6, 3]} fog={[3, 16]} fogColor="#E3EEF0">
        <Built g={districtGeo()} />
        <Cars t={t} />
        <group position={[0, y, 0]} scale={[k, 1, k]}><Fuse k="square500">{[-1, 1].map((q) => <group key={q}><RBox at={[q, 0.02, 0]} size={[0.06, 0.06, 2.06]} r={0.012} mat={g} /><RBox at={[0, 0.02, q]} size={[2.06, 0.06, 0.06]} r={0.012} mat={g} /></group>)}</Fuse><mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={once("lb-sq", () => new THREE.MeshBasicMaterial({ color: "#FFD43B", transparent: true, opacity: 0.28, depthWrite: false }))}><planeGeometry args={[2, 2]} /></mesh></group>
        <Tape at={[-1 + a, 0.09, 1.1]} rot={[-0.7, 0, 0]} len={2 * a} w={0.12} /><Tape at={[1.1, 0.09, 1 - b]} rot={[-Math.PI / 2, 0, Math.PI / 2]} len={2 * b} w={0.12} />
        <Pn t={t} look={HERO} seed={1} at={h} yaw={yw} scale={s} aim={[0, 0, 0.2]} hs={0.8} pose={{ lean: 0.1, arms: [{ to: [-0.36, 1.36, 0.36], pole: [-1, -0.7, 0] }, { to: [0.2, 1.02, 0.3], pole: [1, -0.5, -0.3] }], face: { smile: 0.5 } }} hands={[{ i: 0, dir: [-0.35, 0.05, 1], up: [0.3, 1, 0], pose: "open" }, { i: 1, dir: [0, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      </Studio>
      <Tag p={[0, 0.1, 1.1]} view={cam} dy={54} dx={90} on={pop(t, T.long - 0.05)} size={54} bg={LOOKH}>500 մ</Tag><Tag p={[1.1, 0.1, 0]} view={cam} dx={-20} on={pop(t, T.wide - 0.1)} size={54} bg={LOOKH}>500 մ</Tag>
      <Tag x={540} y={236} on={1} size={60} bg="#CFEDE4">քո թաղամասը</Tag>
    </>
  );
};

// ================================================================ counts
const DIMT = "#8798A8", WARM = "#FFD861";
const Rise: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.counts.start - 0.1, B0 = tabM(TAB), e = (c: Cell) => smooth((t - s0 - 0.05 - 0.9 * ((c.c + c.r) / 46)) / 0.4), g = smooth((t - s0) / 0.5), n = Math.round(229 * clamp01((t - s0 - 0.1) / 1.25));
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.18, -0.1], h: 1.34, yaw: -0.62, pitch: 0.2 }, { at: s0, dur: 1.5, c: [0.02, 1.2, -0.08], h: 1.5, yaw: -0.36, pitch: 0.26 }, { at: T.empty - 0.15, dur: 1.4, c: [0, 1.2, -0.05], h: 1.86, yaw: 0.05, pitch: 0.54 }]);
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={TAB} /><Squares far put={(c) => onTab(B0, TAB, c, c.n === 0 ? 1.15 * e(c) + 0.1 * Math.sin(t * 2.5 + c.i) * e(c) : -0.05)} tint={(c) => (c.n === 0 ? hexMix("#FFFFFF", WARM, e(c)) : hexMix("#FFFFFF", DIMT, 0.75 * g))} />
        <Crew t={t} aim={tabP(TAB, 0.4 * Math.sin(t * 1.5), 0, 0.1)} faces={[{ open: 0.25, brow: 0.8 }, { smile: -0.4, brow: 0.9, worry: 0.1 }, { smile: -0.1, brow: 0.6 }]} point={null} lean={0.08} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, s0 + 0.15)} size={68}><span style={{ display: "inline-block", minWidth: 122, textAlign: "right" }}>{n}</span> դատարկ</Tag>
      <Note on={1} x={775} >տվյալների սխեմա</Note>
    </>
  );
};
const Threes: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.but35 - 0.1, B0 = tabM(TAB), k = (c: Cell) => smooth((t - T.but35 - 0.02 - 0.55 * random(`tk${c.i}`)) / 0.35), g = smooth((t - s0) / 0.4), P = cellP(TAB, TRIPLE, 0.09), b = bump(t, T.n3 - 0.1, 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, -0.05], h: 1.86, yaw: 0.05, pitch: 0.54 }, { at: T.n35 + 0.35, dur: 1.5, c: P, h: 0.3, yaw: 0.42, pitch: 0.5 }]);
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={TAB} /><Squares put={(c) => onTab(B0, TAB, c, c.n === 3 ? 1.3 * k(c) + (c === TRIPLE ? 0.35 * b : 0) : c.n === 0 ? 1.15 * (1 - g) : -0.05)} tint={(c) => (c.n === 3 ? hexMix("#FFFFFF", WARM, k(c)) : c.n === 0 ? hexMix(WARM, DIMT, g) : hexMix("#FFFFFF", DIMT, 0.75))} />
        <Crew t={t} aim={P} faces={[{ smile: -0.4, brow: 0.6, worry: 0.5 }, { smile: -0.5, worry: -0.4 }, { smile: -0.2, brow: 0.5 }]} point={null} lean={0.08} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, T.n35 - 0.05)} size={64} bg="#FFD9DE" line={HIT}>35-ը՝ 3 հարվածով</Tag>
      <Note on={1} x={775} >տվյալների սխեմա</Note>
    </>
  );
};
// the two groups as two stacks of map squares on a counter, and she between them
const CTR = 0.6, SQ = 0.045;
const counterGeo = () => build("lb-ctr", () => [{ g: BX(3.4, 0.07, 0.6, 0.02), c: "#A5714C", at: [0, CTR - 0.035, 0] }, { g: BX(3.2, CTR - 0.07, 0.5), c: "#6B4836", at: [0, (CTR - 0.07) / 2, 0] }, ...Array.from({ length: 5 }, (_, i): Part => ({ g: BX(0.52, 0.38, 0.02), c: "#7D5742", at: [-1.24 + i * 0.62, 0.27, 0.255] }))]);
const TwoStacks: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.look - 0.1, w = 8, X = (k: number) => (k === 0 ? -0.62 : 0.6), D = (c: Cell) => (c.n === 0 ? 0.95 * (c.rank / 229) : 0.35 + 0.6 * (c.rank / 35)), u = (c: Cell) => smooth((t - s0 + 0.35 - D(c)) / 0.55);
  const L: V3 = [-0.62, 1.35, 0.1], R: V3 = [0.62, 0.72, 0.1], q1 = smooth((t - T.qEmpty + 0.2) / 0.35), q2 = smooth((t - T.qRep + 0.2) / 0.35), hold = T.cEnd + 0.15, swing = t > hold ? 0.5 - 0.5 * Math.cos((t - hold) * 1.9) : 1;
  const lk = t < T.you - 0.3 ? smooth((t - s0 - 0.7) / 0.5) : t < T.qEmpty - 0.2 ? 0.5 : t < T.qRep - 0.2 ? 0.5 - 0.5 * q1 : t < hold ? q2 : 1 - swing, you = t > T.you - 0.3 && t < T.qEmpty - 0.2, aim: V3 = you ? [0.05, 1.45, 5] : mix3(L, R, lk);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.17, 0], h: 2.2, yaw: -0.3, pitch: 0.1 }, { at: s0, dur: 3.2, c: [0, 1.2, 0], h: 2.0, yaw: 0.0, pitch: 0.12 }, { at: T.qEmpty - 0.35, dur: 0.85, c: [-0.36, 1.36, 0], h: 1.42, yaw: 0.2, pitch: 0.08 }, { at: T.qRep - 0.35, dur: 0.85, c: [0.36, 1.1, 0], h: 1.42, yaw: -0.2, pitch: 0.16 }, { at: hold, dur: 1.1, c: [0, 1.17, 0], h: 1.9, yaw: 0.0, pitch: 0.12 }, { at: hold + 1.1, dur: 2.2, c: [0, 1.17, 0], h: 1.8, yaw: 0.1 }]);
  const Z = new THREE.Vector3(0, 0, 0), from = (c: Cell) => new THREE.Matrix4().compose(new THREE.Vector3((c.c - 11.5) * 0.06, 0.2 + 0.05 * random(`ff${c.i}`), 1.5 + 0.5 * random(`fz${c.i}`)), new THREE.Quaternion(), new THREE.Vector3(SQ, SQ, SQ));
  const put = (c: Cell) => { if (c.n !== 0 && c.n !== 3) return null; const k = u(c); if (k <= 0) return null; const to = inStack(X(c.k), CTR, 0.06, SQ, w, c.rank); if (k >= 1) return to; const a = from(c), p1 = new THREE.Vector3(), q0 = new THREE.Quaternion(), s1 = new THREE.Vector3(), p2 = Z.clone(), qq = new THREE.Quaternion(); a.decompose(p1, q0, s1); to.decompose(p2, qq, s1); return new THREE.Matrix4().compose(p1.lerp(p2, k).add(new THREE.Vector3(0, 0.55 * Math.sin(Math.PI * k), 0.25 * Math.sin(Math.PI * k))), q0.slerp(qq, k), s1); };
  const back = (n: number, k: number) => { const done = CELLS.filter((c) => c.k === k && u(c) >= 1).length, rows = Math.floor(done / w); return rows ? <mesh position={[X(k), CTR + (rows * SQ) / 2, 0.02]} scale={[w * SQ, rows * SQ, 0.06]} geometry={BX(1, 1, 1)} material={clay("#E8E1D2")} castShadow receiveShadow /> : null; };
  const f0 = pop(t, T.qEmpty - 0.05), f3 = pop(t, T.qRep - 0.05), z0 = t > hold ? 1 - swing : 0.5, onL = ramp(t, T.qEmpty - 0.35, 0.25) * (1 - ramp(t, T.qRep - 0.1, 0.25)), onR = ramp(t, T.qRep - 0.35, 0.25) * (1 - ramp(t, hold + 0.4, 0.3)), bob = 0.02 * Math.sin(t * 2.6);
  return (
    <>
      <Ops t={t} view={cam} at={[0, 1.1, 0]} area={1.9}>
        <Built g={counterGeo()} mat={painted(0.6, { coat: 0.15 })} />
        <Squares far put={put} />{back(229, 0)}{back(35, 3)}
        <Oper t={t} at={[0, 0, -0.42]} aim={aim} hs={0.7} pose={{ twist: 0.25 * (you ? 0 : lk - 0.5) * 2, side: 0.05 * (lk - 0.5), arms: [{ to: [-0.24, 0.93, 0.2], pole: [-1, -0.2, -0.6] }, { to: t > T.you - 0.2 ? [0.08, 1.3, 0.24] : [0.24, 0.93, 0.2], pole: [0.9, -0.8, 0] }], face: { smile: -0.15, brow: you ? 0.8 : 0.45, worry: 0.25, open: 0 } }} hands={[{ i: 0, dir: [-0.1, -0.7, 0.7], up: [0, 0.7, 0.7], pose: "flat" }, { i: 1, dir: t > T.you - 0.2 ? [-0.25, 1, -0.05] : [0.1, -0.7, 0.7], up: t > T.you - 0.2 ? [0.4, 0.1, 1] : [0, 0.7, 0.7], pose: t > T.you - 0.2 ? "fist" : "flat" }]} />
        <QMark at={[-0.62, 1.98 + bob, 0.12]} s={0.2 * f0 * (1 + 0.25 * (z0 < 0.5 ? 0 : z0 - 0.5))} rot={[0, 0.1, 0.08 * Math.sin(t * 2)]} /><QMark at={[0.62, 1.12 - bob, 0.12]} s={0.2 * f3 * (1 + 0.25 * (z0 > 0.5 ? 0 : 0.5 - z0))} rot={[0, -0.1, -0.08 * Math.sin(t * 2)]} />
        <Shaft a={[-0.75, 3.6, 0.9]} b={[-0.6, 0.55, 0]} r={0.42} k={0.4 * f0 * (t > hold ? 1 - swing : 1 - q2)} c="#FFE2A8" /><Shaft a={[0.75, 3.6, 0.9]} b={[0.6, 0.55, 0]} r={0.42} k={0.45 * f3 * (t > hold ? swing : 1)} c="#FFE2A8" />
      </Ops>
      <Tag x={Math.max(232, Math.min(screenOf([-0.6, 0.5, 0.3], cam).x, onL > 0.02 || onR > 0.02 ? 999 : Math.min(765, screenOf([0.52, 0.5, 0.3], cam).x) - 455))} y={Math.min(1056, screenOf([-0.6, 0.5, 0.3], cam).y)} on={pop(t, s0 + 0.5) * (1 - onR)} size={46}>229 դատարկ</Tag>
      <Tag x={Math.min(765, screenOf([0.52, 0.5, 0.3], cam).x)} y={Math.min(1056, screenOf([0.52, 0.5, 0.3], cam).y)} on={pop(t, s0 + 0.8) * (1 - onL)} size={42} bg="#FFD9DE" line={HIT}>35-ը՝ 3 հարվածով</Tag>
    </>
  );
};

// ================================================================ model
const libGeo = () => build("lb-lib", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#4C6A5E", at: [0, 2, -1.42] }, { g: BX(9, 0.1, 6), c: "#7B5D45", at: [0, -0.05, 1.5] }, { g: BX(3.6, 2.9, 0.05), c: "#5A3D2C", at: [0, 1.45, -1.34] }];
  for (let r = 0; r < 7; r++) { const y = 0.1 + r * 0.42; o.push({ g: BX(3.6, 0.045, 0.32), c: "#8A5F42", at: [0, y, -1.18] }); let x = -1.74; for (let i = 0; x < 1.68; i++) { const w = 0.045 + 0.05 * random(`lw${r}|${i}`), h = 0.25 + 0.1 * random(`lh${r}|${i}`); if (!(r === 3 && x > 0.2 && x < 0.36) && random(`lg${r}|${i}`) > 0.06) o.push({ g: BX(w, h, 0.2), c: ["#5F8C84", "#48699A", "#B7A985", "#DED6C2", "#7C6B94", "#7C9A72", "#9A7B63"][Math.floor(random(`lc${r}|${i}`) * 7)], at: [x + w / 2, y + 0.023 + h / 2, -1.16] }); x += w + 0.006; } }
  for (const x of [-1.82, 1.82, -0.6, 0.62]) o.push({ g: BX(0.05, 2.95, 0.34), c: "#8A5F42", at: [x, 1.47, -1.18] });
  return o;
});
const TakeBook: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.model.start - 0.1, k = smooth((t - T.took - 0.05) / 0.6), yaw = lerp(2.35, 0.05, k), at: V3 = [-0.02, 0, -0.55], from: V3 = [0.28, 1.53, -1.1], to: V3 = [0, 1.2, -0.17], b = mix3(from, to, k), up = 0.1 * Math.sin(Math.PI * k);
  const br: V3 = [lerp(0, -0.12, k), lerp(Math.PI / 2, 0.02, k), 0], bk: V3 = [b[0], b[1] + up, b[2]], reach = smooth((t - s0) / 0.5);
  const grip = (s: number): V3 => (k > 0.6 ? own(at, yaw, [bk[0] + s * 0.225, bk[1] - 0.19, bk[2] - 0.05]) : own(at, yaw, mix3([0.24, 1.15, -0.8], [bk[0] - 0.03, bk[1] - 0.04, bk[2] + 0.1], reach)));
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.4, -0.6], h: 1.75, yaw: -0.42, pitch: 0.04 }, { at: s0, dur: 2.6, c: [0, 1.4, -0.4], h: 1.3, yaw: 0.02, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.5]} area={1.9} floor={false} bg="#33483F" light={2.0} ambient={0.62} shade={0.8} keyColor="#FFE3B4" keyDir={[-2.2, 5, 4]}>
        <Built g={libGeo()} /><LampG at={[-0.85, 2.35, -0.5]} /><Soft color="#FFDF9A" pts={[{ p: [-0.85, 2.25, -0.5], r: 0.8, a: 0.5 }]} /><pointLight intensity={0} /><pointLight position={[-0.7, 2.1, 0]} color="#FFD08A" intensity={2.6} distance={4} decay={1.6} />
        <Anal t={t} at={at} yaw={yaw} aim={k > 0.7 ? [0.05, 1.42, 5] : bk} pose={{ arms: k > 0.6 ? [{ to: grip(-1), pole: [-1, -0.7, 0] }, { to: grip(1), pole: [1, -0.7, 0] }] : [{ swing: 0.3, bend: 0.8, out: 0.15 }, { to: grip(1), pole: [1, -0.8, 0] }], face: { smile: 0.2, brow: 0.5 } }} hands={k > 0.6 ? [{ i: 0, dir: [0.55, 0.2, 0.75], up: [-0.8, 0.1, 0.5] }, { i: 1, dir: [-0.55, 0.2, 0.75], up: [0.8, 0.1, 0.5] }] : [{ i: 1, dir: [0, 0.1, 1], up: [0.6, 0.8, 0] }]} />
        <group position={bk} rotation={br}><Fuse k="book"><RBox at={[0, 0, 0]} size={[0.38, 0.48, 0.075]} r={0.014} mat={clay(MODEL, { rough: 0.5, coat: 0.2 })} /><RBox at={[0.012, 0, 0]} size={[0.375, 0.455, 0.055]} r={0.006} mat={clay("#FFF7E6")} /></Fuse>{k > 0.3 ? <><Words at={[0, 0.15, 0.0395]} h={0.105} max={0.35}>Պուասոնի</Words><Words at={[0, 0.045, 0.0395]} h={0.105} max={0.35}>բաշխում</Words><Fuse k="bookbars">{[2, 5, 4, 2, 1].map((h, i) => <RBox key={i} at={[-0.09 + i * 0.045, -0.14 + h * 0.009, 0.04]} size={[0.034, h * 0.018, 0.006]} r={0.002} mat={clay(INK)} shadow={false} />)}</Fuse></> : null}</group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.poi - 0.05)} size={62} bg="#FFDF9A" line="#B97A00">Պուասոնի բաշխում</Tag>
    </>
  );
};
// rain on paving stones: the same shower everywhere, every drop for itself
const PV = { nx: 7, nz: 6, s: 0.52, x0: -1.82, z0: -0.85 };
const DROPS = Array.from({ length: 39 }, (_, i) => ({ x: PV.x0 + PV.nx * PV.s * (0.03 + 0.94 * random(`rx${i}|509`)), z: PV.z0 + PV.nz * PV.s * (0.03 + 0.94 * random(`rz${i}|509`)), r: 0.062 + 0.022 * random(`rr${i}`), at: i / 39 })); // 39 drops on 42 slabs: the mean of the map, 537/576
const yardGeo = () => build("lb-yard", () => {
  const o: Part[] = [{ g: BX(12, 0.08, 9), c: "#7E8798", at: [0, -0.075, 1] }];
  for (let i = -6; i < PV.nx + 6; i++) for (let j = -2; j < PV.nz + 4; j++) { const inn = i >= 0 && i < PV.nx && j >= 0 && j < PV.nz; o.push({ g: BX(PV.s - 0.022, 0.05, PV.s - 0.022), c: inn ? hexMix("#D3D9E2", "#DEE2E8", random(`ys${i}|${j}`)) : hexMix("#A3ABBB", "#ACB4C2", random(`ys${i}|${j}`)), at: [PV.x0 + (i + 0.5) * PV.s, -0.025, PV.z0 + (j + 0.5) * PV.s] }); }
  // a brick front with a door and two windows
  o.push({ g: BX(12, 4, 0.1), c: "#5C5A70", at: [0, 2, -2.02] });
  for (let r = 0; r < 34; r++) for (let i = 0; i < 40; i++) o.push({ g: BX(0.232, 0.074, 0.05), c: hexMix("#8E7480", "#A5858A", random(`yb${r}|${i}`)), at: [-4.8 + i * 0.245 + (r % 2 ? 0.12 : 0), 0.04 + r * 0.086, -1.97] });
  o.push({ g: BX(0.98, 1.98, 0.08), c: "#E4E0DA", at: [-0.95, 0.99, -1.93] }, { g: BX(0.8, 1.86, 0.08), c: "#3F6F68", at: [-0.95, 0.95, -1.9] }, ...[[-0.18, 1.35], [0.18, 1.35], [-0.18, 0.6], [0.18, 0.6]].map(([x, y]): Part => ({ g: BX(0.28, 0.6, 0.02), c: "#4D8078", at: [-0.95 + x, y, -1.86] })), { g: SP(0.03), c: "#D9B250", at: [-0.62, 0.95, -1.84] }, { g: BX(1.2, 0.12, 0.42), c: "#C9CBD3", at: [-0.95, 0.06, -1.72] });
  for (const x of [0.55, 1.95]) { o.push({ g: BX(0.98, 1.18, 0.08), c: "#E4E0DA", at: [x, 1.45, -1.93] }, { g: BX(0.82, 1.02, 0.08), c: "#4A5878", at: [x, 1.45, -1.91] }, { g: BX(1.1, 0.08, 0.2), c: "#E4E0DA", at: [x, 0.84, -1.88] }, { g: BX(0.04, 1.02, 0.03), c: "#E4E0DA", at: [x, 1.45, -1.86] }, { g: BX(0.82, 0.04, 0.03), c: "#E4E0DA", at: [x, 1.45, -1.86] }); for (const s of [-1, 1]) for (const q of [-1, 1]) o.push({ g: BX(0.03, 0.62, 0.005), c: "#C9C7D2", at: [x + q * 0.205, 1.45 + 0.255, -1.865], rot: [0, 0, s * 0.67] }, { g: BX(0.03, 0.62, 0.005), c: "#C9C7D2", at: [x + q * 0.205, 1.45 - 0.255, -1.865], rot: [0, 0, s * 0.67] }); }
  o.push({ g: CY(0.04, 3.6, 12), c: "#5B6B7E", at: [1.27, 1.8, -1.88] });
  return o;
});
const streakGeo = () => once("lb-st", () => new THREE.CapsuleGeometry(0.012, 0.2, 4, 8)), spotGeo = () => once("lb-sp", () => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.07 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 1); if (i) s.lineTo(r * Math.cos(a), r * Math.sin(a)); else s.moveTo(r, 0); } return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2); });
const Spots: React.FC<{ pts: { x: number; z: number; r: number }[] }> = ({ pts }) => { const m = useInst(white("spot", spotGeo), painted(0.16, { coat: 0.8, env: 1.0, tint: "#51719C" }), 60), M = new THREE.Matrix4(); for (let i = 0; i < 60; i++) { const p = pts[i]; m.setColorAt(i, WHITE); m.setMatrixAt(i, p ? M.compose(new THREE.Vector3(p.x, 0.004, p.z), new THREE.Quaternion().setFromAxisAngle(YU, i), new THREE.Vector3(p.r, 1, p.r)) : ZERO); } m.instanceMatrix.needsUpdate = true; m.castShadow = false; return <primitive object={m} />; };
const Streaks: React.FC<{ pts: V3[] }> = ({ pts }) => { const m = useInst(white("streak", streakGeo), painted(0.1, { env: 0.55, tint: "#B9D8F5", emissive: "#9CC6F0", glow: 0.45 }), 90), M = new THREE.Matrix4(); for (let i = 0; i < 90; i++) { const p = pts[i]; m.setColorAt(i, WHITE); m.setMatrixAt(i, p ? M.makeTranslation(...p) : ZERO); } m.instanceMatrix.needsUpdate = true; m.castShadow = false; return <primitive object={m} />; };
const WAT: V3 = [-1.06, 0.1, -1.4];
const Umbrella: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot }) => { const c = clay("#2B2F42", { rough: 0.6, side: THREE.DoubleSide }); return <group position={at} rotation={rot}><Fuse k="umbrella"><Seg a={[0, -0.48, 0]} b={[0, 0.92, 0]} r={0.012} mat={clay("#8A5D3E")} /><Lathe at={[0, 0.58, 0]} name="lb-umb" pts={[[0.64, 0], [0.55, 0.13], [0.36, 0.25], [0.16, 0.315], [0, 0.33]]} mat={c} />{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <Tube key={i} name={`lb-rib${i}`} pts={[[0.64 * Math.cos(a), 0.575, 0.64 * Math.sin(a)], [0.55 * Math.cos(a), 0.712, 0.55 * Math.sin(a)], [0.36 * Math.cos(a), 0.834, 0.36 * Math.sin(a)], [0, 0.915, 0]]} r={0.007} mat={clay("#3C425C")} />; })}</Fuse></group>; };
const Bowler: React.FC = () => <Fuse k={`Bowler`}><group position={[0, 0.115, -0.015]} rotation={[-0.1, 0, 0]}><Lathe at={[0, 0, 0]} name="lb-bowl" pts={[[0.292, 0.012], [0.3, 0.03], [0.225, 0.022], [0.213, 0.1], [0.165, 0.165], [0.08, 0.188], [0, 0.19]]} mat={clay("#32364B", { rough: 0.7, side: THREE.DoubleSide })} /><mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={ring(0.219, 0.011)} material={clay("#1E2130")} scale={[1, 1, 1.8]} /></group></Fuse>;
const COATL: ToyLook = { ...ANAL, top: "#5D6486", sleeve: "#5D6486", legs: "#3B3F55" };
const Yard: React.FC<Omit<StudioProps, "children"> & { t: number; pts: { x: number; z: number; r: number }[]; fall: V3[]; aim: V3; face: ToyPose["face"]; shake?: number; children?: React.ReactNode }> = ({ t, pts, fall, aim, face, shake = 0, children, ...p }) => (
  <Studio at={[0, 0.3, 0]} area={3} floor={false} bg="#A9B4C6" light={1.9} ambient={0.78} shade={0.7} keyColor="#EAF1FF" keyDir={[-3, 6, 4]} {...p}>
    <Built g={yardGeo()} mat={painted(0.75)} /><pointLight intensity={0} /><pointLight position={[WAT[0] + 0.5, 1.5, WAT[2] + 0.75]} color="#FFE9D0" intensity={1.1} distance={1.8} decay={1.4} /><Spots pts={pts} /><Streaks pts={fall} />
    <Pn t={t} seed={3} look={COATL} onTorso={<Jacket c="#4D5474" shirt="#F1ECE0" tie="#2F6B63" />} onHead={<><Specs /><Fuse k="rainsides">{[-1, 1].map((s) => <Ball key={s} at={[s * 0.19, 0.03, 0.02]} r={[0.03, 0.07, 0.06]} mat={clay("#CFC8BD", { rough: 0.8 })} />)}</Fuse><Bowler /></>} at={WAT} yaw={0.42} aim={aim} hs={0.8} pose={{ lean: 0.06, head: { yaw: shake }, arms: [{ to: [-0.25, 1.12, 0.21], pole: [-1, -0.9, 0] }, { to: [0.1, 1.02, 0.28], pole: [1, -0.6, 0] }], face }} hands={[{ i: 0, dir: [0.55, 0.25, 0.7], up: [-0.6, 0.3, 0.8], pose: "fist" }, { i: 1, dir: [-0.6, 0.1, 0.7], up: [0.2, 1, 0.2], pose: "open" }]}><Umbrella at={[-0.215, 1.42, 0.24]} rot={[-0.1, 0, -0.17]} /><Lathe at={[0, 0.44, 0]} name="lb-skirt" pts={[[0.215, 0], [0.22, 0.02], [0.195, 0.2], [0.172, 0.36], [0.165, 0.42]]} mat={clay("#5D6486", { rough: 0.8, side: THREE.DoubleSide })} /></Pn>
    {children}
  </Studio>
);
const extra = (t: number, k: number): V3[] => Array.from({ length: Math.round(34 * k) }, (_, i) => { const v = (random(`ex${i}`) + t * (1.1 + 0.3 * random(`ev${i}`))) % 1; return [-4 + 8 * random(`exx${i}`), 3.4 * (1 - v), -1.7 + (random(`exz${i}`) > 0.5 ? 0.35 * random(`e1${i}`) : 3.9 + 1.2 * random(`e2${i}`))] as V3; });
const Rain: React.FC<ShotP> = ({ t, T }) => {
  const a = T.inModel - 0.5, b = T.calc - 0.75, land = (d: (typeof DROPS)[number]) => lerp(a, b, d.at), wide = smooth((t - T.mean + 0.35) / 1.3);
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 0.82, -0.3], h: 2.3, yaw: 0.46, pitch: 0.3 }, { at: T.inModel - 0.1, dur: 2.2, c: [-0.45, 0.78, -0.3], h: 2.5, yaw: 0.24, pitch: 0.36 }, { at: T.mean - 0.35, dur: 2.4, c: [0, 0.62, -0.3], h: 3.7, yaw: -0.08, pitch: 0.5 }]);
  const pts = DROPS.filter((d) => t > land(d)).map((d) => ({ ...d, r: d.r * Math.min(1, pop(t, land(d)) + 0.001) })), fall = DROPS.filter((d) => t > land(d) - 0.4 && t < land(d)).map((d) => [d.x, ((land(d) - t) / 0.4) * 3.2 + 0.1, d.z] as V3);
  const last = [...DROPS].reverse().find((d) => t > land(d) - 0.2) ?? DROPS[0];
  return (
    <>
      <Yard t={t} view={cam} pts={pts} fall={[...fall, ...extra(t, 0.4 + 0.6 * wide)]} aim={[last.x, 0.1, last.z]} face={{ smile: -0.05, brow: 0.45 }}>{DROPS.map((d, i) => { const u = (t - land(d)) / 0.6; return u > 0 && u < 1 ? <mesh key={i} position={[d.x, 0.012, d.z]} rotation={[Math.PI / 2, 0, 0]} scale={0.06 + 0.2 * smooth(u)} geometry={ring(1, 0.06)} material={fade("#6E97C9", 1 - u)} /> : null; })}{wide > 0.05 ? <group position={[PV.x0 + (PV.nx * PV.s) / 2, 0.012, PV.z0 + (PV.nz * PV.s) / 2]}>{[-1, 1].map((q) => <group key={q}><group position={[(q * PV.nx * PV.s) / 2, 0, 0]} scale={[1, 1, wide]}><RBox at={[0, 0, 0]} size={[0.045, 0.03, PV.nz * PV.s]} r={0.012} mat={clay(MODEL, { emissive: MODEL, glow: 0.3 })} /></group><group position={[0, 0, (q * PV.nz * PV.s) / 2]} scale={[wide, 1, 1]}><RBox at={[0, 0, 0]} size={[PV.nx * PV.s, 0.03, 0.045]} r={0.012} mat={clay(MODEL, { emissive: MODEL, glow: 0.3 })} /></group></group>)}</group> : null}</Yard>
      <Tag x={540} y={236} on={io(t, T.indep - 0.1, T.mean)} size={60} bg="#FFDF9A" line="#B97A00">անկախ</Tag><Tag x={540} y={236} on={pop(t, T.mean + 0.1)} size={50} bg="#FFDF9A" line="#B97A00">միջին խտությունը՝ նույնը</Tag>
      <Note on={1} >մոդել</Note>
    </>
  );
};
const Cross: React.FC<{ x: number; y: number; r: number; on: number }> = ({ x, y, r, on }) => on <= 0.02 ? null : <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{["#FFFFFF", INK].map((c, i) => <g key={c} stroke={c} strokeWidth={i ? 24 : 44} strokeLinecap="round"><line x1={x - r} y1={y - r * 0.6} x2={x - r + 2 * r * clamp01(on * 2)} y2={y - r * 0.6 + 1.2 * r * clamp01(on * 2)} />{on > 0.5 ? <line x1={x + r} y1={y - r * 0.6} x2={x + r - 2 * r * clamp01(on * 2 - 1)} y2={y - r * 0.6 + 1.2 * r * clamp01(on * 2 - 1)} /> : null}</g>)}</svg>;
const NotSame: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.every + 0.55) / 0.6), S = 42, cam = shotAt(t, [{ at: 0, c: [-0.15, 0.7, -0.35], h: 3.2, yaw: -0.36, pitch: 0.44 }, { at: T.rnd - 0.1, dur: 2.6, c: [0, 0.62, -0.3], h: 3.4, yaw: 0.05, pitch: 0.54 }]);
  const pts = Array.from({ length: S }, (_, i) => { const d = DROPS[i % DROPS.length], cx = PV.x0 + ((i % PV.nx) + 0.5) * PV.s, cz = PV.z0 + (Math.floor(i / PV.nx) + 0.5) * PV.s; return { x: lerp(d.x, cx, k), z: lerp(d.z, cz, k), r: i < DROPS.length ? lerp(d.r, 0.075, k) : 0.075 * k }; }), c = screenOf([0, 0, 0.55], cam);
  return (
    <>
      <Yard t={t} view={cam} pts={pts} fall={extra(t, 0.5)} aim={[0.2, 0, 0.6]} shake={0.28 * Math.sin((t - T.every) * 7) * smooth((t - T.every) / 0.3)} face={{ smile: -0.4 * k, brow: 0.3 + 0.4 * k, worry: 0.3 * k }} />
      <Cross x={c.x} y={c.y - 20} r={245} on={ramp(t, T.same - 0.05, 0.4)} />
      <Tag x={540} y={236} on={io(t, T.rnd + 0.1, T.every - 0.1)} size={56} bg="#FFDF9A" line="#B97A00">պատահական</Tag><Tag x={540} y={236} on={pop(t, T.every - 0.1)} size={54}>ամեն տեղ նույնը</Tag>
    </>
  );
};
// the calculating machine turns, and orange squares come out and stack up
const CQ = 0.0212, CX6 = (k: number) => -1.0 + k * 0.19;
const deskGeo = () => build("lb-desk", () => [{ g: BX(2.7, 0.06, 0.8, 0.02), c: "#A5714C", at: [0, 0.71, 0] }, ...[-1.2, 1.2].map((x): Part => ({ g: BX(0.44, 0.68, 0.62), c: "#7D5742", at: [x, 0.34, -0.02] })), { g: BX(1.14, 0.03, 0.2), c: "#6B4836", at: [-0.525, 0.755, 0.12] }]);
const Machine: React.FC<{ turn: number }> = ({ turn }) => (
  <group position={[0.47, 0.74, 0.08]}><Fuse k="machine"><RBox at={[0, 0.1, 0]} size={[0.36, 0.2, 0.3]} r={0.03} mat={gloss("#3D5F7C")} /><RBox at={[0, 0.2, -0.06]} size={[0.32, 0.08, 0.14]} r={0.03} mat={gloss("#4B7294")} /><RBox at={[-0.19, 0.12, 0.02]} size={[0.03, 0.05, 0.16]} r={0.008} mat={clay("#22303F")} />
    {Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[-0.12 + (i % 4) * 0.08, 0.13 - Math.floor(i / 4) * 0.045, 0.155]} r={[0.018, 0.018, 0.012]} mat={gloss("#F3ECDC")} />)}</Fuse>
    <group position={[0.2, 0.12, 0]} rotation={[turn, 0, 0]}><Fuse k="crank"><Seg a={[0, 0, 0]} b={[0.03, 0, 0]} r={0.022} mat={metal()} /><Seg a={[0.03, 0, 0]} b={[0.03, 0.12, 0]} r={0.011} mat={metal()} /><Seg a={[0.03, 0.12, 0]} b={[0.09, 0.12, 0]} r={0.019} mat={clay("#5A3D2C")} /></Fuse></group></group>
);
const Predict: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.m0 - 0.35, T.m1 - 0.12, T.m2 - 0.12, T.m3 - 0.12, T.m3 + 0.3, T.m3 + 0.65], du = [1.25, 0.85, 0.65, 0.45, 0.35, 0.35], g = (k: number) => clamp01((t - at[k]) / du[k]), run = at.reduce((a, x, k) => a + clamp01((t - x) / du[k]), 0), turn = 5.2 * run * 1.4 + 0.9 * Math.max(0, t - T.calc + 0.2) * (t < at[0] ? 2 : 0);
  const cam = shotAt(t, [{ at: 0, c: [0.25, 1.12, 0], h: 1.6, yaw: 0.42, pitch: 0.16 }, { at: T.calc - 0.1, dur: 2.2, c: [-0.16, 1.24, 0], h: 1.98, yaw: 0.04, pitch: 0.14 }, { at: T.m1, dur: 3.4, c: [-0.18, 1.24, 0], h: 1.88, yaw: -0.08, pitch: 0.12 }]);
  const an: V3 = [0.52, 0, -0.5], h: V3 = own(an, 0, [0.47 + 0.26, 0.74 + 0.12 + 0.12 * Math.cos(turn), 0.08 + 0.12 * Math.sin(turn)]), cur = at.filter((x) => t > x).length - 1;
  return (
    <>
      <Studio view={cam} at={[0, 1.0, 0]} area={1.8} floor={false} bg="#33483F" light={2.0} ambient={0.64} shade={0.8} keyColor="#FFE3B4" keyDir={[2.2, 5, 4]}>
        <Built g={libGeo()} /><Built g={deskGeo()} mat={painted(0.6, { coat: 0.15 })} /><LampG at={[0.1, 2.3, -0.3]} /><Soft color="#FFDF9A" pts={[{ p: [0.1, 2.2, -0.3], r: 0.7, a: 0.45 }]} /><pointLight intensity={0} /><pointLight position={[0.2, 2.0, 0.3]} color="#FFD08A" intensity={2.4} distance={4} decay={1.6} />
        <Machine turn={turn} /><ModelTiles at={(k) => [CX6(k), 0.77, 0.12]} q={CQ} grow={g} from={[0.27, 0.87, 0.12]} />
        <group position={[0.92, 0.745, 0.12]} rotation={[-Math.PI / 2, 0, 0.3]}><Fuse k="paper"><RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.006]} r={0.002} mat={clay("#FBF6EA")} />{[0.1, 0.06, 0.02, -0.02].map((y, i) => <RBox key={y} at={[-0.02 * (i % 2), y, 0.004]} size={[0.16 - 0.04 * (i % 2), 0.008, 0.002]} r={0.0005} mat={clay("#6E6676")} shadow={false} />)}</Fuse></group>
        <Anal t={t} at={an} aim={cur >= 0 && t < T.rnd - 0.4 ? [CX6(Math.max(0, cur)), 0.77 + (EXPE[Math.max(0, cur)] / 5) * CQ * g(Math.max(0, cur)), 0.12] : [0.45, 0.9, 0.2]} pose={{ lean: 0.1, arms: [{ to: own(an, 0, [0.3, 0.83, -0.08]), pole: [-1, -0.3, -0.4] }, { to: h, pole: [1, -0.2, -0.5] }], face: { smile: 0.1, brow: 0.35 + 0.3 * clamp01(run / 3) } }} hands={[{ i: 0, dir: [0.1, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, -0.1, 1], up: [0, 1, 0.1], pose: "fist" }]} />
      </Studio>
      {CAT.map((c, k) => <React.Fragment key={k}><Num p={[CX6(k), 0.72, 0.42]} view={cam} on={ramp(t, at[k], 0.25)} size={44} color="#FFFFFF">{c}</Num><Tag p={[CX6(k), 0.77 + Math.ceil(EXPE[k] / 5) * CQ + 0.085, 0.14]} view={cam} on={pop(t, at[k] + du[k] * 0.55) * (k < 5 ? 1 - ramp(t, at[k + 1] + du[k + 1] * 0.55 - 0.1, 0.12) : 1)} size={42} bg={MODEL}>{dec(EXPE[k])}</Tag></React.Fragment>)}
      <Tag x={540} y={236} on={pop(t, T.calc + 0.15)} size={54} bg="#FFDF9A" line="#B97A00">մոդելի կանխատեսումը</Tag>
      <Note on={ramp(t, at[0], 0.3)} x={730}>հարված՝ քառակուսում</Note>
    </>
  );
};

// ================================================================ showcase: a skyline of squares on a roof
const Q = 0.0413, BASE = 0.5, KX = (k: number) => (k - 2.5) * 0.53;
type SkyP = { t: number; view: View; g?: number; gm?: number; dimS?: (k: number) => number; dimM?: (k: number) => number; fit?: number; beams?: [number, number]; aims: [V3, V3, V3]; faces: CrewP["faces"]; children?: React.ReactNode; hat?: number; bare?: boolean; area?: number };
const Skyline: React.FC<SkyP> = ({ t, view, g = 1, gm = 1, dimS = () => 0, dimM = () => 0, fit = 0, beams = [0, 0], aims, faces, hat = 0, children, area = 2.6 }) => {
  const sx = (k: number) => KX(k) - 2.8 * Q * (1 - 0.72 * fit), mx = (k: number) => KX(k) + 2.8 * Q * (1 - 0.72 * fit), f = (c: Cell) => smooth((g * 1.35 - 0.35 * (c.rank / OBS[c.k]) - 0.06 * c.k) / 0.45);
  const put = (c: Cell) => { const k = f(c); if (k <= 0) return null; const m = inStack(sx(c.k), BASE, 0.06, Q, 5, c.rank); return k >= 1 ? m : m.premultiply(new THREE.Matrix4().makeTranslation(0, 1.3 * (1 - k), 0.9 * (1 - k))); }, stone = clay("#7F8AB8", { rough: 0.9 });
  const o1: V3 = [0.64, 0, -0.48], o2: V3 = [1.04, 0, -0.8], o3: V3 = [1.44, 0, -0.48];
  return (
    <NightS view={view} at={[0, 1.2, 0]} area={area} light={2.2} ambient={0.75} keyColor="#E6ECFF" keyDir={[-2.4, 5, 5.4]} fog={[8, 62]} fogColor="#33468A">
      <Sky c={NSKY} /><Swarm shadow={false} mat={flat("#DCE6FF")} pts={STARS} /><Moon at={[10.5, 21, -72]} r={2.1} />
      <FarCity /><Lights t={t} k={1 - 0.55 * Math.max(...beams)} /><Balloon at={[5.4, 6.6, -22]} s={1.5} t={t} /><Balloon at={[-1.2, 8.4, -34]} s={1.4} t={t} yaw={0.2} />
      <Fuse k="ledge"><RBox at={[0, -0.1, -0.6]} size={[9, 0.2, 2.6]} mat={clay("#46527F", { rough: 0.95 })} /><RBox at={[0, 0.0, 0.05]} size={[4.4, 1.0, 0.42]} r={0.02} mat={stone} /><RBox at={[0, BASE - 0.03, 0.05]} size={[4.5, 0.06, 0.5]} r={0.02} mat={clay("#98A3CE", { rough: 0.85 })} /></Fuse>
      <Squares far put={put} tint={(c) => hexMix("#FFFFFF", "#6F7CA8", dimS(c.k))} />
      {OBS.map((n, k) => { const r = Math.floor(n / 5); return g > 0.98 && r ? <RBox key={k} at={[sx(k), BASE + (r * Q) / 2, 0.02]} size={[5 * Q, r * Q, 0.066]} r={0.004} mat={clay(hexMix("#E8E1D2", "#5D6890", dimS(k)))} /> : null; })}
      <ModelTiles at={(k) => [mx(k), BASE, 0.03 - 0.07 * fit]} q={Q} grow={(k) => clamp01(gm * 1.4 - 0.08 * k)} tint={(k) => hexMix(MODEL, "#6A6480", dimM(k) * 0.85)} />
      <Oper t={t} at={o1} aim={aims[0]} pose={{ arms: [{ to: [-0.2, 1.0, 0.22], pole: [-1, -0.3, -0.5] }, { to: [0.08, 1.3, 0.24], pole: [0.8, -1, 0.1] }], face: faces[0] }} hands={[{ i: 0, dir: [0.1, -0.7, 0.7], up: [0, 0.7, 0.7], pose: "flat" }, { i: 1, dir: [-0.25, 1, -0.05], up: [0.4, 0.1, 1], pose: "fist" }]} />
      <Offi t={t} at={o2} aim={aims[1]} onHead={hat > 0.02 ? <group position={[0.16 * hat, 0.2 * bump(hat, 0, 1), 0]} scale={hat > 0.98 ? 0.001 : 1}><CapO c="#93885B" /></group> : undefined} pose={{ arms: [hat > 0.02 ? { to: hat < 0.98 ? [-0.2, 1.72 - 0.1 * hat, 0.12] : [-0.16, 1.66 + 0.012 * Math.sin(t * 9), 0.05], pole: [-1, 0, 0.3] } : { to: [-0.14, 1.02, 0.24], pole: [-1, -0.4, -0.4] }, hat > 0.5 ? { to: [0.17, 1.06, 0.26], pole: [1, -0.4, -0.4] } : { to: [0.14, 1.02, 0.24], pole: [1, -0.4, -0.4] }], face: faces[1] }} hands={[{ i: 0, dir: hat > 0.02 ? [0.35, 0.8, -0.1] : [0.8, -0.1, 0.5], up: hat > 0.02 ? [-0.8, 0.4, 0.3] : [0, 0.8, 0.6], pose: "open" }, { i: 1, dir: [-0.8, -0.1, 0.5], up: [0, 0.8, 0.6], pose: "open" }]}>{hat > 0.98 ? <group position={[0.1, 1.1, 0.4]} rotation={[0.35, 0, 0]} scale={0.9}><CapO c="#93885B" /></group> : null}</Offi>
      <Anal t={t} at={o3} yaw={-0.25} aim={aims[2]} pose={{ arms: [{ to: [-0.22, 1.12, 0.32], pole: [-1, -0.6, -0.2] }, { to: [0.15, 1.0, 0.24], pole: [1, -0.4, -0.4] }], face: faces[2] }} hands={[{ i: 0, dir: [-0.5, -0.2, 0.9], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.7, 0, 0.6], up: [0, 0.8, 0.6], pose: "fist" }]} />
      {[0, 3].map((k, i) => <Shaft key={k} a={[KX(k) * 0.4 + (i ? -0.1 : -0.5), 4.8, 1.8]} b={[KX(k), BASE - 0.2, 0.05]} r={i ? 0.36 : 0.5} k={(i ? 0.8 : 0.42) * beams[i]} c="#FFE2B0" />)}
      {children}
    </NightS>
  );
};
const Labels: React.FC<{ view: View; s: number; m: number; cat?: number; hot?: (k: number) => number }> = ({ view, s, m, cat = 1, hot = () => 0 }) => <>{CAT.map((c, k) => { const p = (y: number): V3 => [KX(k), y, 0.27], h = hot(k), wd = k < 3 ? 39 : 42; return <React.Fragment key={k}><Num p={p(0.4)} view={view} on={cat} size={46 + 8 * h} color={h > 0.3 ? LOOKH : "#FFFFFF"}>{c}</Num><Num p={p(0.225)} view={view} on={s} size={42 + 4 * h} color="#FFFFFF">{OBS[k]}</Num><Num p={p(0.045)} view={view} on={m} size={wd} color="#FFC94A">{dec(EXPE[k])}</Num></React.Fragment>; })}</>;
const FAR: V3 = [0, 1.5, 6], colTop = (k: number): V3 => [KX(k), BASE + (OBS[k] / 5) * Q, 0.05];
const Pairs: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.show.start - 0.1, w = bump(t, T.white - 0.1, 2.0), o = ramp(t, T.orange - 0.15, 0.4) * (1 - ramp(t, T.very - 0.3, 0.3)), wh = ramp(t, T.white - 0.15, 0.4) * (1 - ramp(t, T.orange - 0.3, 0.3));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.26, 0], h: 3.7, yaw: 0.34, pitch: 0.03 }, { at: s0, dur: 3.4, c: [0, 1.28, 0], h: 3.24, yaw: 0.03, pitch: 0.05 }, { at: T.orange - 0.2, dur: 3, c: [0, 1.28, 0], h: 3.15, yaw: -0.05 }]);
  const look = o > 0.4 ? colTop(1) : colTop(0);
  return (
    <>
      <Skyline t={t} view={cam} g={0.55 + 0.45 * clamp01((t - s0) / 1.2) + 0.5 * clamp01((t - s0 - 0.6) / 0.8)} gm={clamp01((t - s0 - 0.35) / 1.5)} dimM={() => wh} dimS={() => o} aims={[look, look, look]} faces={[{ smile: 0, brow: 0.7, open: 0.2 * w }, { smile: -0.3, brow: 0.8 }, { smile: 0.15, brow: 0.4 }]} />
      <Labels view={cam} cat={ramp(t, s0 + 0.5, 0.3)} s={ramp(t, T.seen - 0.1, 0.3)} m={ramp(t, T.orange + 0.35, 0.3)} />
      <Tag x={540} y={236} on={io(t, s0 + 0.2, T.white + 0.05)} size={48}>դիտվածը և կանխատեսումը</Tag>
      <Tag x={700} y={372} on={pop(t, T.white - 0.05)} size={50 + 6 * wh}>դիտված</Tag><Tag x={700} y={462} on={pop(t, T.orange - 0.05)} size={50 + 6 * o} bg={MODEL}>մոդել</Tag>
    </>
  );
};
const NearTops: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.4, 1.24, 0], h: 2.1, yaw: -0.26, pitch: 0.08 }, { at: T.very - 0.2, dur: 1.9, c: [0.42, 1.22, 0], h: 1.78, yaw: 0.05, pitch: 0.1 }]), k2 = colTop(2);
  return (
    <>
      <Skyline t={t} view={cam} aims={[k2, k2, colTop(3)]} faces={[{ open: 0.35, brow: 0.9 }, { smile: -0.2, brow: 1, worry: 0.3 }, { smile: 0.25, brow: 0.5 }]}>
        <Tick at={[KX(2), k2[1] + 0.13, 0.12]} s={0.6 * pop(t, T.close - 0.1)} /><Tick at={[KX(3), colTop(3)[1] + 0.14, 0.12]} s={0.6 * pop(t, T.close + 0.1)} />
      </Skyline>
      <Tag x={540} y={236} on={pop(t, T.very - 0.05)} size={62} bg="#CFEDE4">շատ մոտ են</Tag>
    </>
  );
};
const ModelToo: React.FC<ShotP> = ({ t, T }) => {
  const a = ramp(t, T.sEmpty - 0.2, 0.35) * (1 - ramp(t, T.multi - 0.2, 0.3)), b = ramp(t, T.multi - 0.15, 0.35), cam = shotAt(t, [{ at: 0, c: [-0.62, 1.16, 0], h: 2.8, yaw: 0.34, pitch: 0.03 }, { at: T.also, dur: 1.8, c: [-0.66, 1.14, 0], h: 2.66, yaw: 0.12, pitch: 0.04 }, { at: T.multi - 0.35, dur: 1.1, c: [0.5, 0.93, 0], h: 2.2, yaw: -0.14, pitch: 0.07 }]);
  return (
    <>
      <Skyline t={t} view={cam} dimS={() => 0.8} dimM={(k) => (a > 0.05 ? (k ? a : 0) : b > 0.05 ? (k < 2 ? b : 0) : 0)} aims={[colTop(b > 0.3 ? 2 : 0), colTop(b > 0.3 ? 3 : 0), colTop(b > 0.3 ? 3 : 0)]} faces={[{ smile: 0, brow: 0.5 }, { smile: -0.35, brow: 0.5, worry: 0.2 }, { smile: 0.2, brow: 0.5 }]} />
      <Labels view={cam} s={1} m={1} hot={(k) => (k === 0 ? a : k > 1 ? b : 0)} />
      <Tag x={540} y={236} on={io(t, T.also, T.sEmpty + 0.0)} size={56} bg={MODEL}>մոդել</Tag><Tag x={540} y={236} on={io(t, T.sEmpty - 0.05, T.multi)} size={56} bg={MODEL}>դատարկ տեղեր</Tag><Tag x={540} y={236} on={pop(t, T.multi - 0.05)} size={56} bg={MODEL}>բազմակի հարվածներ</Tag>
    </>
  );
};
// six quiet seconds: nothing on the chart moves, the lights rest on 0 and 3, the camera goes to the threes and back, the officer takes off his cap
const Compare: React.FC<ShotP> = ({ t, T }) => {
  const b0 = ramp(t, T.c0 - 0.35, 0.5), b3 = ramp(t, T.c3 - 0.2, 0.5), d = Math.max(b0, b3) * 0.8, s0 = T.comp - 0.1, cam = shotAt(t, [{ at: 0, c: [0, 1.26, 0], h: 3.3, yaw: 0.16, pitch: 0.06 }, { at: s0, dur: 2.6, c: [0, 1.28, 0], h: 3.12, yaw: 0.0, pitch: 0.05 }, { at: T.c3 + 1.3, dur: 1.2, c: [0.42, 0.88, 0], h: 2.04, yaw: -0.1, pitch: 0.06 }, { at: T.c3 + 4.6, dur: 1.4, c: [0, 1.28, 0], h: 3.05, yaw: 0.05, pitch: 0.05 }]);
  const h0 = T.c3 + 2.3, hat = smooth((t - h0) / 0.8), L = colTop(0), M = colTop(3), sw = t < T.c3 + 0.6 ? 0 : 0.5 - 0.5 * Math.cos((t - T.c3 - 0.6) * 1.15), aim = b3 > 0.5 ? mix3(M, L, sw) : L;
  return (
    <>
      <Skyline t={t} view={cam} beams={[b0, b3]} dimS={(k) => (k === 0 ? (b0 > 0.1 ? 0 : d) : k === 3 ? (b3 > 0.1 ? 0 : d) : d)} dimM={(k) => (k === 0 ? (b0 > 0.1 ? 0 : d) : k === 3 ? (b3 > 0.1 ? 0 : d) : d)} hat={hat} aims={[aim, t > h0 + 1.6 ? FAR : M, t > T.c3 + 4 ? [0.74, 1.6, -0.3] : aim]} faces={[{ smile: 0.0, brow: 0.55 }, { smile: hat > 0.5 ? -0.25 : -0.4, brow: 0.6, worry: 0.75 * hat }, { smile: 0.2, brow: 0.4 }]} />
      <Labels view={cam} s={1} m={1} hot={(k) => (k === 0 ? b0 : k === 3 ? b3 : 0)} />
      <Tag x={405} y={236} on={1} size={50}>դիտված</Tag><Tag x={690} y={236} on={1} size={50} bg={MODEL}>մոդել</Tag>
    </>
  );
};

// ================================================================ doubt
const LT2: Tab = { at: [0, 0.9, 0.02], tilt: 0.44, S: 1.6 }, LS2 = 0.34, SEL = { x: 0.18, z: 0.28, s: 0.5 };
const miniGeo = () => build("lb-mini", () => { const o: Part[] = [], p = 1 / N; for (const c of CELLS) { o.push({ g: BX(p * 0.93, 0.02, p * 0.93), c: "#FFFFFF", at: [(c.c - 11.5) * p, 0, (c.r - 11.5) * p] }); for (const [x, z] of c.pins) o.push({ g: bush(1), c: HIT, at: [(c.c - 11.5 + x) * p, 0.02, (c.r - 11.5 + z) * p], s: [0.0062, 0.0062, 0.0062] }); } return o; });
const Selected: React.FC<{ lift?: number; glow?: number }> = ({ lift = 0, glow = 0.4 }) => <group position={[SEL.x, 0.055 + lift, SEL.z]} scale={SEL.s}><Built g={miniGeo()} />{[-1, 1].map((s) => <group key={s}><RBox at={[s * 0.515, 0, 0]} size={[0.035, 0.05, 1.065]} r={0.012} mat={clay(LOOKH, { emissive: LOOKH, glow })} /><RBox at={[0, 0, s * 0.515]} size={[1.065, 0.05, 0.035]} r={0.012} mat={clay(LOOKH, { emissive: LOOKH, glow })} /></group>)}</group>;
const PartOf: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.doubt.start - 0.1, P = tabP(LT2, SEL.x, 0.06, SEL.z), no = smooth((t - T.no + 0.1) / 0.3), sh = 0.38 * Math.sin((t - T.no + 0.1) * 9) * no * (1 - ramp(t, T.no + 0.75, 0.3));
  const cam = shotAt(t, [{ at: 0, c: P, h: 0.8, yaw: -0.34, pitch: 0.78 }, { at: s0, dur: 0.55, c: P, h: 0.7, yaw: -0.2, pitch: 0.7 }, { at: T.all - 0.3, dur: 0.95, c: [0, 1.3, -0.05], h: 2.2, yaw: 0.05, pitch: 0.44 }, { at: T.no - 0.1, dur: 1.4, c: [0.08, 1.28, -0.2], h: 1.8, yaw: -0.05, pitch: 0.34 }]);
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={LT2} felt="#6F8F86"><group position={[0, 0.02, 0]} scale={LS2}><Built g={londonGeo(false)} /></group><Selected /></Board>
        <Crew t={t} aim={no > 0.5 ? [0.1, 1.55, 3] : tabP(LT2, 0.5 * Math.sin((t - s0) * 2), 0, -0.1)} shakeA={sh} faces={[{ smile: -0.2, brow: 0.6 }, { smile: -0.3, brow: 0.9, open: 0.3 * bump(t, T.all, 1.2) }, { smile: -0.25, brow: 0.2 }]} point={tabP(LT2, 0.05, 0.12, -0.42)} pointK={smooth((t - T.all + 0.2) / 0.4)} />
      </Ops>
      <Tag x={540} y={236} on={io(t, T.all - 0.1, T.no)} size={60}>ամբողջ Լոնդո՞նը</Tag><Tag x={540} y={236} on={pop(t, T.no - 0.05)} size={66} bg={LOOKH}>ոչ</Tag>
      <Note on={1} >սխեմա</Note>
    </>
  );
};
// today's study of all of London: more in the south; how much more is only sketched
const WIDE = (() => { const o: { x: number; z: number; o: number }[] = []; for (let i = 0; o.length < 190; i++) { const a = random(`wa${i}`) * 6.283, r = 2.05 * Math.sqrt(random(`wr${i}`)), x = r * Math.cos(a), z = r * Math.sin(a), p = 0.1 + 0.9 * Math.pow((z + 2.05) / 4.1, 2.1); if (random(`wp${i}`) < p) o.push({ x, z, o: random(`wo${i}`) }); } return o; })();
const officeGeo = () => build("lb-office", () => { const o: Part[] = [{ g: BX(12, 5, 0.1), c: "#D3E3EA", at: [0, 2.2, -1.75] }, { g: BX(12, 0.1, 8), c: "#D9C2A4", at: [0, -0.05, 2] }, { g: BX(12, 0.12, 0.05), c: "#FFFFFF", at: [0, 0.06, -1.68] }, { g: BX(1.7, 1.35, 0.06), c: "#FFFFFF", at: [-0.5, 2.0, -1.7] }, { g: BX(1.56, 1.21, 0.06), c: "#BFE2F5", at: [-0.5, 2.0, -1.68] }, { g: BX(0.05, 1.21, 0.07), c: "#FFFFFF", at: [-0.5, 2.0, -1.67] }];
  for (let i = 0; i < 9; i++) { const h = 0.2 + 0.5 * random(`ow${i}`); o.push({ g: BX(0.15, h, 0.02), c: ["#9CC0D6", "#8FB4CC", "#A9CADC"][i % 3], at: [-1.18 + i * 0.17, 1.4 + h / 2, -1.645] }); }
  o.push({ g: BX(1.0, 0.045, 0.24), c: "#B98A62", at: [1.05, 1.62, -1.58] }); let x = 0.6; for (let i = 0; x < 1.42; i++) { const w = 0.05 + 0.04 * random(`oq${i}`), h = 0.24 + 0.08 * random(`oh${i}`); o.push({ g: BX(w, h, 0.17), c: ["#5FA595", "#5B8DBE", "#E3CFA4", "#8A78A8", "#FFFFFF"][i % 5], at: [x + w / 2, 1.645 + h / 2, -1.58] }); x += w + 0.01; }
  return o; });
const WidePins: React.FC<{ t: number; late: (z: number) => number }> = ({ t, late }) => {
  const m = useInst(pinGeo(), pinMat(), WIDE.length), M = new THREE.Matrix4(), B0 = tabM(LT2), u = LS2;
  WIDE.forEach((p, i) => { m.setColorAt(i, WHITE); const x = (t - late(p.z) - 0.9 * p.o) / 0.34; m.setMatrixAt(i, x < 0 ? ZERO : M.makeTranslation(p.x * u, 0.05 + 0.5 * Math.max(0, 1 - x * x) * (x < 1 ? 1 : 0), p.z * u).multiply(new THREE.Matrix4().makeScale(0.11, 0.11, 0.11)).premultiply(B0)); }); m.instanceMatrix.needsUpdate = true;
  return <primitive object={m} />;
};
const WiderStudy: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.wider - 0.12, late = (z: number) => (z > 0.55 ? T.south - 0.25 : s0 + 0.15);
  const k = smooth((t - T.south + 0.2) / 0.5), cam = shotAt(t, [{ at: 0, c: [0, 1.24, -0.05], h: 2.3, yaw: -0.32, pitch: 0.36 }, { at: s0, dur: 3.8, c: [0, 1.18, -0.05], h: 1.95, yaw: 0.06, pitch: 0.48 }]), aim = tabP(LT2, 0, 0, lerp(-0.2, 0.45, k)), r1: V3 = [-0.52, 0, -1.0], r2: V3 = [0.52, 0, -1.0];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -0.1]} area={2.3} floor={false} bg="#D3E3EA" light={2.4} ambient={0.78} shade={0.78} keyDir={[-2.6, 5.6, 4]}>
        <Built g={officeGeo()} /><group position={[1.5, 0, -1.2]}><Fuse k="plant"><Lathe at={[0, 0, 0]} name="lb-pt2" pts={[[0, 0], [0.14, 0], [0.19, 0.32], [0.17, 0.32], [0, 0.28]]} mat={clay("#FFFFFF")} />{Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.14 + 0.03 * (i % 3); return <Seg key={i} a={[0, 0.3, 0]} b={[Math.cos(a) * r * 1.9, 0.85 + 0.1 * (i % 4), Math.sin(a) * r * 1.6]} r={0.012} r2={0.055} mat={clay(i % 2 ? "#5FA04A" : "#7DB862")} />; })}</Fuse></group>
        <Board T={LT2} felt="#F1EEE6"><group position={[0, 0.02, 0]} scale={LS2}><Built g={londonGeo(false)} /></group></Board><WidePins t={t} late={late} />
        <Pn t={t} seed={3} at={r1} yaw={0.1} aim={aim} look={{ top: "#5FA595", hair: "#2C2430", style: "bob", logo: false, legs: "#4A5578" }} pose={{ lean: 0.12, arms: [{ to: [-0.2, 1.16, 0.26], pole: [-1, -0.4, -0.5] }, { to: [0.08, 1.3, 0.24], pole: [0.8, -1, 0.1] }], face: { smile: 0.05, brow: 0.4 + 0.4 * k, open: 0.25 * bump(t, T.dens, 0.7) } }} hands={[{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.25, 1, -0.05], up: [0.4, 0.1, 1], pose: "fist" }]} />
        <Pn t={t} seed={7} at={r2} yaw={-0.1} aim={aim} look={{ top: "#8A78A8", hair: "#6B3A2E", style: "short", logo: false, skin: "#C98F66", legs: "#3B4260" }} onHead={<Specs />} pose={{ lean: 0.16, arms: [{ to: mix3([-0.12, 1.3, 0.28], [-0.24, 1.29, 0.4], k), pole: [-1, -0.4, -0.3] }, { to: [0.2, 1.16, 0.26], pole: [1, -0.4, -0.5] }], face: { smile: 0.1, brow: 0.4 } }} hands={[{ i: 0, dir: [-0.15, -0.3, 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      </Studio>
      <Tag p={tabP(LT2, -0.56, 0.04, -0.68)} view={cam} on={pop(t, s0 + 0.5)} size={40}>հյուսիս</Tag><Tag x={350} y={1058} on={pop(t, T.south - 0.05)} size={48} bg="#FFD9DE" line={HIT}>հարավ՝ ավելի խիտ</Tag>
      <Tag x={540} y={236} on={pop(t, s0 + 0.2)} size={52}>ամբողջ Լոնդոնը</Tag><Note on={1} >սխեմա</Note>
    </>
  );
};
const Say: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.our - 0.12, cam = shotAt(t, [{ at: 0, c: [0.05, 1.24, -0.1], h: 2.7, yaw: -0.74, pitch: -0.03 }, { at: s0, dur: 2.8, c: [0.12, 1.26, -0.1], h: 2.36, yaw: -0.5, pitch: 0.0 }]);
  return (
    <>
      <Skyline t={t} view={cam} hat={1} aims={[colTop(1), colTop(2), FAR]} faces={[{ smile: 0, brow: 0.3 }, { smile: -0.2, worry: 0.4, brow: 0.3 }, { smile: 0.15, brow: 0.5, open: 0 }]}>{(() => { const k = smooth((t - T.sel + 0.2) / 0.6), m = clay(LOOKH, { emissive: LOOKH, glow: 0.45 }), w = 3.24, h = 1.99; return k <= 0.02 ? null : <group position={[0, BASE + h / 2, 0.16]}>{[-1, 1].map((e) => <group key={e}><group position={[(e * w) / 2, 0, 0]} scale={[1, k, 1]}><RBox at={[0, 0, 0]} size={[0.045, h, 0.045]} r={0.015} mat={m} /></group><group position={[0, (e * h) / 2, 0]} scale={[k, 1, 1]}><RBox at={[0, 0, 0]} size={[w + 0.045, 0.045, 0.045]} r={0.015} mat={m} /></group></group>)}</group>; })()}</Skyline>
      <Labels view={cam} s={0} m={0} /><Tag x={540} y={236} on={pop(t, T.sel - 0.05)} size={58} bg={LOOKH}>ընտրված տարածք</Tag>
    </>
  );
};
const ThisSize: React.FC<ShotP> = (p) => <Measure {...p} who="anal" v={2} t0={p.T.size - 0.3} tk={p.T.size - 1.2} tag={p.T.size - 0.1} />;
const Fits: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.near + 0.15) / 0.8), cam = shotAt(t, [{ at: 0, c: [-0.06, 1.22, 0], h: 2.95, yaw: 0.26, pitch: 0.05 }, { at: T.obs - 0.1, dur: 2.8, c: [-0.02, 1.2, 0], h: 2.8, yaw: 0.02, pitch: 0.07 }]);
  return (
    <>
      <Skyline t={t} view={cam} hat={1} fit={k} aims={[colTop(0), colTop(3), colTop(1)]} faces={[{ smile: 0.1, brow: 0.7 }, { smile: -0.15, brow: 0.7, worry: 0.3 }, { smile: 0.3, brow: 0.5 }]}>
        {[0, 1, 2, 3].map((i) => <Tick key={i} at={[KX(i), colTop(i)[1] + 0.13, 0.12]} s={0.62 * pop(t, T.near + 0.55 + 0.1 * i)} />)}
      </Skyline>
      <Labels view={cam} s={1} m={1} /><Tag x={540} y={236} on={pop(t, T.near - 0.05)} size={52} bg="#CFEDE4">մոտ՝ պատահական մոդելին</Tag>
    </>
  );
};
// the glass goes over the pins once more; the sight has nothing to hold on to and goes out
const Lens: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.here - 0.12, u = smooth((t - s0) / 1.9), lx = lerp(-0.36, 0.34, u), lz = -0.12 + 0.1 * Math.sin(u * 5), P = tabP(TAB, lx, 0.05, lz), off = smooth((t - T.sign - 0.1) / 0.6), B0 = tabM(TAB), at: V3 = [0.02, 0, CZ + 0.02], hd: V3 = [P[0] * 0.8 + 0.03, P[1] + 0.13, P[2] - 0.33], hv: V3 = [hd[0] - P[0], hd[1] + 0.0 - P[1], hd[2] + 0.06 - P[2]], hl = Math.hypot(...hv);
  const cam = shotAt(t, [{ at: 0, c: [-0.08, 1.2, -0.12], h: 1.3, yaw: -0.36, pitch: 0.46 }, { at: s0, dur: 2.7, c: [0.04, 1.27, -0.12], h: 1.66, yaw: 0.06, pitch: 0.42 }]);
  const pc = TAB.S / N, mag = 1.8, RG = 0.168, glass = (c: Cell) => { const x = (c.c - 11.5) * pc - lx, z = (c.r - 11.5) * pc - lz, d = Math.hypot(x, z); return d < (RG - 0.012) / mag ? new THREE.Matrix4().makeTranslation(lx + x * mag, 0.03, lz + z * mag).multiply(new THREE.Matrix4().makeScale(pc * mag, pc * mag, pc * mag)).premultiply(B0) : d < RG - 0.035 ? null : onTab(B0, TAB, c); };
  const S = [((TRIO2.c - 11.5) * TAB.S) / N, 0.12 + 0.35 * off, ((TRIO2.r - 11.5) * TAB.S) / N] as V3, brass = metal("#E2B64E", { rough: 0.25 });
  return (
    <>
      <Ops t={t} view={cam}>
        <Board T={TAB}><Sight at={S} r={0.17 + 0.12 * off} k={1 - off} turn={off} /></Board><Squares put={glass} />
        <Seg a={[P[0] + (hv[0] / hl) * 0.2, P[1] + (hv[1] / hl) * 0.2 - 0.01, P[2] + (hv[2] / hl) * 0.2]} b={[P[0] + hv[0] * 1.12, P[1] + hv[1] * 1.12, P[2] + hv[2] * 1.12]} r={0.021} mat={clay("#5A3D2C", { rough: 0.4 })} />
        <group position={P} rotation={[TAB.tilt, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} geometry={ring(0.19, 0.018)} material={brass} castShadow /><Ball at={[0, 0, 0]} r={[0.185, 0.018, 0.185]} mat={clay("#E6F6FF", { opacity: 0.28, rough: 0.05, coat: 1, env: 1.4 })} shadow={false} /></group>
        <Oper t={t} at={[-0.74, 0, CZ]} yaw={0.18} aim={P} pose={{ lean: 0.12, arms: [{ to: [-0.2, 1.2, 0.24], pole: [-1, -0.4, -0.5] }, { to: [0.08, 1.12, 0.28], pole: [1, -0.6, 0] }], face: { smile: 0.0, brow: 0.45 } }} hands={[{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.7, 0.1, 0.6], up: [0, 0.8, 0.6] }]} />
        <Offi t={t} at={at} aim={off > 0.6 ? [0.1, 1.5, 4] : P} pose={{ lean: 0.2, arms: [{ to: [-0.2, 1.2, 0.26], pole: [-1, -0.4, -0.5] }, { to: own(at, 0, hd), pole: [1, -0.2, -0.6] }], head: { yaw: 0.25 * Math.sin((t - T.notF + 0.3) * 8) * ramp(t, T.notF - 0.3, 0.2) }, face: { smile: -0.25, brow: 0.3, worry: 0.3 * off } }} hands={[{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [0.05, -0.3, 1], up: [0, 1, 0.3], pose: "fist" }]} />
        <Anal t={t} at={[0.8, 0, CZ]} yaw={-0.18} aim={P} pose={{ lean: 0.1, arms: [{ to: [-0.08, 1.3, 0.24], pole: [-0.8, -1, 0.1] }, { to: [0.2, 1.2, 0.24], pole: [1, -0.4, -0.5] }], face: { smile: 0.1, brow: 0.4 } }} hands={[{ i: 0, dir: [0.25, 1, -0.05], up: [-0.4, 0.1, 1], pose: "fist" }, { i: 1, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      </Ops>
      <Tag x={540} y={236} on={pop(t, T.sign - 0.55)} size={46}>լրացուցիչ կուտակումներ չգտան</Tag><Note on={1} x={775} >տվյալների սխեմա</Note>
    </>
  );
};

// ================================================================ takeaway: morning
const Dawn: React.FC<ShotP> = ({ t, T }) => {
  const d = smooth((t - T.take.start + 0.05) / 1.0), k = smooth((t - T.spec) / 0.5), cam = shotAt(t, [{ at: 0, c: [0.1, 1.36, -0.1], h: 1.5, yaw: -0.2, pitch: 0.08 }, { at: T.take.start - 0.1, dur: 3.4, c: [0.02, 1.36, -0.1], h: 1.22, yaw: 0.04, pitch: 0.1 }]), B0 = tabM(LOWT);
  const aim = mix3([0.7, 1.75, -1.0], mix3([-0.42, 1.15, 0.2], [0.05, 1.45, 5], smooth((t - T.cause) / 0.5)), k);
  return (
    <Ops t={t} view={cam} at={[0, 1.1, 0]} area={1.6} dawn={d}>
      <Board T={LOWT} /><Squares still="low" put={(c) => onTab(B0, LOWT, c)} />
      <Weighing t={t} a={0.0} b={0.0} low={0.35 * smooth((t - T.take.start) / 1.5)} aim={aim} nod={0.1 * bump(t, T.end - 0.5, 0.6)} face={{ smile: 0.3, worry: 0.25, brow: 0.35, blush: 0.25 }} />
    </Ops>
  );
};

// the parts that end in a `Studio`: they are called here until it appears; what else a shot returns lies on the page
const STAGED = new Set<unknown>([Ops, NightS, Shelter, Yard, Skyline, Measure]);
const openShot = (shot: React.ReactNode) => {
  const page: React.ReactElement[] = [], found: StudioProps[] = [];
  const walk = (n: React.ReactNode) => React.Children.forEach(n, (e) => {
    if (!React.isValidElement(e)) return;
    const p = e.props as { children?: React.ReactNode };
    if (e.type === React.Fragment) walk(p.children); else if (e.type === Studio) found.push(p as StudioProps); else if (STAGED.has(e.type)) walk((e.type as (q: unknown) => React.ReactNode)(p)); else page.push(e);
  });
  walk(shot);
  if (found.length !== 1) throw new Error(`a shot of london_bombs has ${found.length} studios`);
  return { stage: found[0], page };
};
const HOOK = "Հատո՞ւկ էին|նշան բռնում", CLOSE = "Կուտակումը դեռ հատուկ|պատճառի ապացույց չէ";
const SceneIn: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end + 0.6;
  // [from, shot, colour of the short dip on the cut]
  const NI = "#141C3A", DAY = "#FFF7EE", plan: [number, React.FC<ShotP>, string][] = [[-1, Weigh, NI], [T.aimQ - 0.25, SightOver, NI], [T.target.start - 0.05, Blackout, NI], [T.lon - 0.1, Overhead, NI], [T.city - 0.15, Whole0, NI], [T.folk - 0.12, Noticed, NI], [T.sep - 0.15, Singled, NI], [T.or - 0.12, ByChance, NI],
    [T.study.start - 0.05, Frame, NI], [T.cut - 0.12, CutUp, NI], [T.them - 0.15, PinsFall, NI], [T.each - 0.12, Side, NI], [T.yer - 0.12, OurDistrict, DAY], [T.imag + 0.35, Laid, DAY], [T.counts.start - 0.05, Rise, NI], [T.but35 - 0.1, Threes, NI], [T.look - 0.12, TwoStacks, NI],
    [T.model.start - 0.05, TakeBook, NI], [T.inModel - 0.12, Rain, DAY], [T.calc - 0.12, Predict, NI], [T.rnd - 0.12, NotSame, DAY], [T.show.start - 0.05, Pairs, NI], [T.very - 0.15, NearTops, NI], [T.also - 0.15, ModelToo, NI], [T.comp - 0.12, Compare, NI],
    [T.doubt.start - 0.05, PartOf, NI], [T.wider - 0.12, WiderStudy, DAY], [T.our - 0.12, Say, NI], [T.size - 0.12, ThisSize, NI], [T.obs - 0.12, Fits, NI], [T.here - 0.12, Lens, NI], [T.take.start - 0.05, Dawn, NI], [end + 0.25, Weigh, NI]];
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], near = plan.slice(1).map(([c, , col]) => ({ k: 1 - Math.min(1, Math.abs(t - c) / 0.12), col })).sort((a, b) => b.k - a.k)[0];
  const { stage: { children, ...st }, page } = openShot((Sh as (p: ShotP) => React.ReactNode)({ t: shot === plan.length - 1 ? Math.min(0.6, t - end - 0.25) : t, T }));
  return (
    <>
      {/* every shot has fog (out of sight where it has none of its own), so that all share the same shaders; nothing is thrown away at a cut (dispose) */}
      <Stage {...st} fog={st.fog ?? [900, 1000]}><Lighter /><group key={shot} dispose={null}>{children}</group></Stage>
      {page.map((e, i) => <React.Fragment key={`${shot}|${i}`}>{e}</React.Fragment>)}
      <div style={{ position: "absolute", inset: 0, background: near.col, opacity: clamp01(near.k) * 0.9 }} />
      {t < T.target.start ? <NTitle text={HOOK} on={1 - ramp(t, T.target.start - 0.3, 0.25)} /> : null}
      {t > T.take.start ? <NTitle text={CLOSE} on={ramp(t, T.take.start + 0.1, 0.35) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const Scene = withFont(SceneIn);
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.three0, name: "pluck1" }, { t: T.none, name: "pluck2" }, { t: T.war + 0.6, name: "swish" }, { t: T.ger + 0.2, name: "whoosh" }, { t: T.or + 0.45, name: "click" }, { t: T.chose + 0.35, name: "thud" }, { t: T.n576, name: "swish" }, { t: T.n500, name: "tick" }, { t: T.that + 0.3, name: "thud" }, { t: T.empty - 0.3, name: "pluck1" },
    { t: T.n35, name: "pluck3" }, { t: T.poi, name: "pop" }, { t: T.m0, name: "click" }, { t: T.m1, name: "click" }, { t: T.m2, name: "click" }, { t: T.m3, name: "click" }, { t: T.close, name: "ding" }, { t: T.c0, name: "tick" }, { t: T.c3, name: "tick" }, { t: T.near + 0.6, name: "ding" }, { t: T.take.start + 0.2, name: "swish" }, { t: T.cause, name: "chime" },
  ];
};
export const LONDON_BOMBS: StudioDef = { id: "LondonBombs3D", short: "london_bombs", raw: RAW, Scene, cues, ownTitle: ["hook", "target", "study", "counts", "model", "showcase", "doubt", "takeaway"] };
