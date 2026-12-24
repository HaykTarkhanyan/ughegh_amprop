// wrinkled_fingers: why fingertips wrinkle in water (03_shorts/wrinkled_fingers: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      a bather's wrinkled hand; the obvious idea (skin drinks water and swells) blows up like a balloon; a signal from the body makes the folds
//   mother    a mother tells the doctor; her son in the bath: two fingers stay smooth, their nerve is broken in the palm; mended, the folds come back
//   nerve     a clinic, then 24 hands: fingers with a cut nerve stay smooth; water alone does nothing
//   vessels   the fingertip cut across: the nerve narrows the vessels, one blood cell in four is missing, the pad sinks, the skin folds; a grape turns raisin
//   tread     maybe like the grooves of a tyre (the question mark sits on the water); 20 people, a water tank, two time bars (100 and 88)
//   twist     Berlin, 40 people: the bars are level; London, a museum hall with 516 visitors: three force meters (3.7, 3.1, 2.7 N, read off the paper's figure)
//   race      two friends, two bowls, one clock: 2 minutes and 37
//   closing   how: the nerve and the vessels light up; what for: two scientists argue in front of a giant hand
// Colours: yellow = the nerve, blue = water, red = blood, teal = wrinkled fingers, grey = smooth fingers (cut nerve), pink = squeezing force.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, fade, gloss, joints, metal, shotAt } from "./studio";
import type { Arm, ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/wrinkled_fingers.json";
import { NERVE, WATER, BLOOD, SKIN, once, add, mul, len3, nrm, ss, q20, basis, toGeo, foldClay, BONES, handRaw, gridNormals, gridIdx, tipRaw, HandBody, BigHand, tipP, handP, HandWater, WET, HAND_WIRE, along, wireMat, HandNerves } from "./parts/bighand";
import type { Raw } from "./parts/bighand";
import { Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { Bathroom, soak } from "./parts/bath";
import { Tick, Clock, Table, Bowl } from "./parts/things";
import { Call } from "./parts/labels";





const FOLDED = INKY.teal;
const SMOOTH = "#8F8AA6";
const FORCE = "#EC5A92";

// ================================================================ geometry
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const PINCH_AT: V3 = [0.335, 0.385, 0.67];

// ---------------------------------------------------------------- the fingertip cut across (unit: its half width is 1; the cut faces +z, the pad is down)
const SEPTA = [-1.28, -0.66, 0.02, 0.7, 1.3]; // where strands hold the skin: the folds form there
const SAMP = [0.8, 1, 0.92, 1, 0.75];
const pit = (f: number) => { let g = 0; SEPTA.forEach((s, i) => { g = Math.max(g, SAMP[i] * Math.exp(-Math.pow(Math.abs(f - s) / 0.13, 1.5))); }); return g; };
const rimR = (f: number, k: number) => { const low = (1 + Math.cos(f)) / 2; return (1 - 0.05 * low * k - 0.2 * k * pit(f)) * (1 - 0.05 * ss(2.2, 2.9, Math.abs(f))); };
const rim = (f: number, k: number, inset = 0): [number, number] => { const R = rimR(f, k) - inset; return [Math.sin(f) * R * 1.05, -Math.cos(f) * R * 0.95]; };
const sheet = (nu: number, nf: number, fn: (a: number, f: number) => { p: V3; c?: number }, f0 = -Math.PI, f1 = Math.PI) => {
  const pos: number[] = [], col: number[] = [], idx = gridIdx(nu, nf);
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nf; b++) { const q = fn(a / nu, lerp(f0, f1, b / nf)); pos.push(...q.p); const c = q.c ?? 1; col.push(c, c * (c < 1 ? c : 1), c * (c < 1 ? c : 1)); }
  const g = toGeo({ pos, nor: new Float32Array(pos.length), idx, col });
  g.computeVertexNormals();
  return g;
};
const NF = 220;
const wallGeo = (k: number) => once(`sw|${k}`, () => sheet(26, NF, (a, f) => { const z = -2.9 * a, kz = k * (1 - ss(-1.5, -2.3, z)); const [x, y] = rim(f, kz); return { p: [x, y, z], c: 1 - 0.34 * kz * pit(f) }; }));
const ringGeo = (i0: number, i1: number, k: number, z: number, up: number) => once(`sr|${i0}|${i1}|${k}|${z}`, () => sheet(8, NF, (a, f) => { const [x, y] = rim(f, k, lerp(i0, i1, a)); return { p: [x, y, z + up * Math.sin(Math.PI * a)] }; }));
const fillGeo = (i0: number, k: number) => once(`sf|${i0}|${k}`, () => sheet(12, NF, (a, f) => { const [x, y] = rim(f, k * (1 - a), i0); return { p: [x * (1 - a), (y - 0.05) * (1 - a) + 0.05, -0.05 + 0.05 * Math.sin((a * Math.PI) / 2)] }; }));
const capGeo = () => once("scap", () => sheet(30, NF, (a, f) => { const [x, y] = rim(f, 0); const z = 1.25 * a, s = Math.sqrt(Math.max(0, 1 - Math.pow(a, 2.4))); return { p: [x * s, y * s, z] }; }));
const ARC: V3[] = [[-0.76, 0.5, 0.05], [-0.72, 0.12, 0.09], [-0.52, -0.3, 0.1], [0, -0.5, 0.11], [0.52, -0.3, 0.1], [0.72, 0.12, 0.09], [0.76, 0.5, 0.05]];
const NRV: V3[] = [[-0.55, 0.62, 0.04], [-0.5, 0.2, 0.1], [-0.33, -0.1, 0.13], [0, -0.22, 0.14], [0.33, -0.1, 0.13], [0.5, 0.2, 0.1], [0.55, 0.62, 0.04]];
const LOBES: { f: number; q: number; r: number }[] = SEPTA.slice(0, -1).flatMap((s, i) => { const m = (s + SEPTA[i + 1]) / 2; return [{ f: m - 0.13, q: 0.24, r: 0.085 }, { f: m + 0.15, q: 0.25, r: 0.085 }, { f: m, q: 0.36, r: 0.07 }]; });
// narrow 0-1: the vessels; few 0-1: every fourth cell goes; pad 0-1: the pad empties; k 0-1: the skin folds; run: how far the blood has flowed
const FingerCut: React.FC<{ narrow: number; few: number; pad: number; k: number; run: number; pulse: number; squeeze: number }> = ({ narrow, few, pad, k, run, pulse, squeeze }) => {
  const kk = q20(k);
  const R = Math.round(lerp(0.125, 0.085, narrow) * 200) / 200;
  const two = THREE.DoubleSide;
  return (
    <group>
      <mesh geometry={wallGeo(kk)} material={foldClay(SKIN, { side: two })} castShadow receiveShadow />
      <mesh geometry={ringGeo(0, 0.075, kk, 0, 0.035)} material={foldClay("#FBE3CE", { side: two })} receiveShadow />
      <mesh geometry={ringGeo(0.075, 0.17, kk, 0, 0.03)} material={foldClay("#EE9E88", { side: two })} receiveShadow />
      <mesh geometry={fillGeo(0.17, kk)} material={foldClay("#FBC9BC", { side: two, rough: 0.7 })} receiveShadow />
      <Ball at={[0, 0.73, -0.98]} r={[0.64, 0.215, 0.86]} mat={gloss("#FBD9CF")} shadow={false} />
      {/* the bone */}
      <Ball at={[0, 0.3, 0.0]} r={[0.37, 0.24, 0.11]} mat={clay("#FFF7E8", { rough: 0.5, coat: 0.2 })} />
      {Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, q = 0.26 * Math.sqrt((i + 0.4) / 13); return <Ball key={i} at={[Math.cos(a) * q, 0.3 + Math.sin(a) * q * 0.6, 0.098 - 0.03 * (q / 0.26)]} r={[0.024, 0.021, 0.012]} mat={clay("#E3CFA9", { rough: 0.8 })} shadow={false} />; })}
      {/* strands from the bone to the skin, and the soft lumps between them that empty */}
      {SEPTA.map((f, i) => { const [x, y] = rim(f, kk, 0.15); return <Seg key={i} a={[Math.sin(f) * 0.28, 0.24 - Math.cos(f) * 0.17, 0.02]} b={[x, y, 0.035]} r={0.026} mat={clay("#FFF3DF", { rough: 0.6 })} shadow={false} />; })}
      {LOBES.map((l, i) => { const [x, y] = rim(l.f, kk * 0.4, l.q); const r = l.r * (1 - 0.3 * pad); return <Ball key={i} at={[x, y, 0.0]} r={[r * 1.12, r, 0.055]} mat={gloss("#FFE0D4", { rough: 0.35 })} shadow={false} />; })}
      {/* the vessel and its blood */}
      <Tube name="arc" pts={ARC} r={R} mat={gloss("#F0808C", { rough: 0.35 })} />
      {Array.from({ length: 16 }, (_, i) => {
        const u = (((i / 16 + run) % 1) + 1) % 1;
        const p = along("arcc", ARC, u);
        const gone = i % 4 === 3 ? few : 0;
        const s = (gone > 0.97 ? 0 : 1 - gone) * lerp(1, 0.84, narrow) * clamp01(Math.min(u, 1 - u) * 30);
        const at: V3 = [p[0], p[1], p[2] + R * 0.82];
        return (
          <React.Fragment key={i}>
            {s > 0.02 ? <group position={at} scale={s}><mesh material={gloss("#C3142C")}><torusGeometry args={[0.052, 0.03, 12, 26]} /></mesh><Ball at={[0, 0, 0]} r={[0.05, 0.05, 0.016]} mat={gloss("#A50F24")} shadow={false} /></group> : null}
            {gone > 0.5 ? <mesh position={at} material={clay("#FFFFFF", { opacity: 0.85 })} scale={clamp01(Math.min(u, 1 - u) * 30)}><torusGeometry args={[0.055, 0.0085, 8, 26]} /></mesh> : null}
          </React.Fragment>
        );
      })}
      {/* the nerve with its twigs on the vessel */}
      <Tube name="nrv" pts={NRV} r={0.03} mat={wireMat(NERVE, 0.45)} />
      {[0.14, 0.32, 0.5, 0.68, 0.86].map((u) => { const a = along("nrvc", NRV, u), b = along("arcc", ARC, u); const e = mix(b, a, (R + 0.012) / Math.max(0.05, len3(...sub(b, a)))); const e2: V3 = [e[0], e[1], e[2] + 0.05]; return <React.Fragment key={u}><Seg a={a} b={e2} r={0.018} mat={wireMat(NERVE, 0.45)} shadow={false} /><Ball at={e2} r={0.034 + 0.022 * squeeze} mat={wireMat(NERVE, 0.45 + 0.5 * squeeze)} shadow={false} /></React.Fragment>; })}
      {[0, 1].map((s) => { const u = pulse; if (u < 0 || u > 0.5) return null; return <Ball key={s} at={along("nrvc", NRV, s ? 1 - u : u)} r={0.062} mat={clay("#FFF6CF", { emissive: "#FFE27A", glow: 1.3 })} shadow={false} />; })}
    </group>
  );
};

// ---------------------------------------------------------------- grape to raisin, tyre
const grapeGeo = (k: number) => once(`gr|${k}`, () => {
  const nu = 84, nv = 168, N1 = nv + 1, pos = new Float32Array((nu + 1) * N1 * 3), col = new Float32Array(pos.length), idx = gridIdx(nu, nv);
  for (let a = 0; a <= nu; a++) for (let b = 0; b < N1; b++) {
    const th = (a / nu) * Math.PI, v = (b / nv) * Math.PI * 2, e = Math.sin(th);
    const p1 = 5 * (v + 0.28 * Math.sin(3.1 * th + 0.6) + 0.12 * Math.sin(7 * th + 2 * v)), p2 = 8 * v + 5 * Math.sin(2.4 * th) + 1.4 * Math.sin(3 * v);
    const w = Math.max(1 - Math.pow(Math.abs(Math.sin(p1)), 0.7), 0.6 * (1 - Math.pow(Math.abs(Math.sin(p2 / 2 + 5 * th)), 0.8))) * Math.pow(e, 0.6);
    const R = 1 - k * (0.1 + 0.27 * w), i = (a * N1 + b) * 3;
    pos.set([Math.sin(v) * e * R * (1 - 0.1 * k), -Math.cos(th) * R * 1.12, Math.cos(v) * e * R * (1 - 0.1 * k)], i);
    const c = 1 - 0.55 * k * w; col.set([c, c, c], i);
  }
  return toGeo({ pos, nor: gridNormals(pos, idx, nu, nv), idx, col });
});
const GROOVES = [-0.2, -0.067, 0.067, 0.2];
const tyreGeo = () => once("tyre", () => {
  const nu = 300, nv = 84, pos: number[] = [], col: number[] = [], idx = gridIdx(nu, nv);
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const g = (a / nu) * Math.PI * 2, q = lerp(-1, 1, b / nv);
    const x = 0.36 * Math.sign(q) * Math.pow(Math.abs(q), 0.75), ax = Math.abs(x);
    let R = 1 - 0.38 * Math.pow(ax / 0.36, 7);
    let c = 1;
    const wave = 0.016 * Math.sin(g * 20);
    for (const s of GROOVES) { const w = ss(0.034, 0.02, Math.abs(x - s - wave)); R -= 0.075 * w; c -= 0.5 * w; }
    if (ax > 0.225 && ax < 0.335) { const w = ss(0.34, 0.6, Math.abs(Math.sin(g * 18 + 8 * ax * Math.sign(x)))) ; R -= 0.06 * (1 - w); c -= 0.45 * (1 - w); }
    pos.push(x, Math.sin(g) * R, Math.cos(g) * R); col.push(c, c, c);
  }
  const m = toGeo({ pos, nor: new Float32Array(pos.length), idx, col });
  m.computeVertexNormals();
  return m;
});

// 24 hands: one merged shape per kind of cut and stage of the folds
const VARIANTS = [[1, 2], [3, 4], [2, 3], [0, 1, 2]]; // the fingers whose nerve is cut
const miniHand = (kind: number, k: number) => once(`mini|${kind}|${k}`, () => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const put = (m: Raw, q: THREE.Quaternion, o: V3, c: V3) => {
    const n0 = pos.length / 3, v = new THREE.Vector3();
    for (let i = 0; i < m.pos.length; i += 3) {
      v.set(m.pos[i], m.pos[i + 1], m.pos[i + 2]).applyQuaternion(q); pos.push(v.x + o[0], v.y + o[1], v.z + o[2]);
      v.set(m.nor[i], m.nor[i + 1], m.nor[i + 2]).applyQuaternion(q); nor.push(v.x, v.y, v.z);
      for (let d = 0; d < 3; d++) col.push(c[d] * (m.col ? m.col[i + d] : 1));
    }
    for (const i of m.idx) idx.push(i + n0);
  };
  const lin = (h: string): V3 => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const I = new THREE.Quaternion();
  put(handRaw(1), I, [0, 0, 0], lin(SKIN));
  BONES.forEach((b, i) => {
    const cut = VARIANTS[kind].includes(i);
    put(tipRaw(b.r, b.L, cut ? 0 : k, i, 24, 56), basis(b.D[2].d, b.D[2].n), b.J[2], lin(cut ? "#B5B0CC" : SKIN));
    const w = HAND_WIRE(i).map((q) => new THREE.Vector3(q[0], q[1], q[2] + 0.012));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w), 40, 0.026, 6, false);
    const ix = Array.from((g.index as THREE.BufferAttribute).array);
    const part = (a: number, z: number, c: string) => put({ pos: g.attributes.position.array, nor: g.attributes.normal.array, idx: ix.slice(Math.round(a * 40) * 36, Math.round(z * 40) * 36) }, I, [0, 0, 0], lin(c));
    if (cut) { part(0, 0.5, "#FFB400"); part(0.62, 1, "#8F8AA6"); } else part(0, 1, "#FFB400");
  });
  return toGeo({ pos, nor, idx, col });
});
const drop = (at: V3, r: number, key: React.Key, o = 1) => (
  <group key={key} position={at}>
    <Ball at={[0, 0, 0]} r={[r, r * 1.05, r]} mat={gloss(WATER, { opacity: Math.round(0.85 * o * 20) / 20, rough: 0.06 })} shadow={false} />
    <mesh position={[0, r * 1.05, 0]} scale={[r * 0.8, r * 1.3, r * 0.8]} material={gloss(WATER, { opacity: Math.round(0.85 * o * 20) / 20, rough: 0.06 })}><coneGeometry args={[1, 1, 20]} /></mesh>
    <Ball at={[-r * 0.35, r * 0.25, r * 0.75]} r={r * 0.2} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} />
  </group>
);
// thin wisps of steam, always behind the people
const Steam: React.FC<{ t: number }> = ({ t }) => (
  <>{[[-0.62, -1.0, 0], [0.5, -1.05, 0.4], [0.72, -0.9, 0.75], [-0.3, -1.1, 0.6]].map(([x, z, o], i) => {
    const k = (((t * 0.28 + o) % 1) + 1) % 1;
    const pts = Array.from({ length: 9 }, (_, j) => [x + 0.045 * Math.sin(j * 1.35 + i), 0.62 + j * 0.14, z] as V3);
    return <Tube key={i} name={`steam${i}`} pts={pts} r={0.022} from={Math.max(0, k * 1.4 - 0.4)} to={k * 1.4} mat={fade("#FFFFFF", 0.55 * Math.sin(Math.PI * k), { rough: 1 })} shadow={false} />;
  })}</>
);
const HERO: ToyLook = { top: INKY.teal, sleeve: SKIN, hair: "#4A3428" };
// where a big hand sits on an arm: its wrist over the arm's end, fingers along d
const onArm = (pose: ToyPose, i: 0 | 1, s: number, d: V3): V3 => { const a = joints(pose).arms[i], e = a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.035)); return add([e.x, e.y, e.z], nrm(d), s * 1.1); };
const Coat: React.FC<{ scope?: boolean }> = ({ scope }) => {
  const w = clay("#FFFFFF", { rough: 0.8 });
  return (
    <>
      <Lathe at={[0, 0, 0]} name="coat" pts={[[0.17, 0.12], [0.178, 0], [0.19, -0.14], [0.21, -0.34], [0.2, -0.34], [0.17, -0.1]]} scale={[1, 1, 0.82]} mat={w} />
      {[-1, 1].map((s) => <Seg key={s} a={[s * 0.075, 0.47, 0.085]} b={[s * 0.012, 0.27, 0.142]} r={0.017} mat={clay("#E3E7EE", { rough: 0.8 })} shadow={false} />)}
      {[0.17, 0.07].map((y) => <Ball key={y} at={[0, y, 0.133]} r={[0.013, 0.013, 0.007]} mat={clay("#9AA3B2")} shadow={false} />)}
      <RBox at={[0.085, 0.3, 0.128]} size={[0.07, 0.07, 0.012]} r={0.005} rot={[0, 0.45, 0]} mat={clay("#EEF1F6", { rough: 0.8 })} shadow={false} />
      <Seg a={[0.08, 0.32, 0.142]} b={[0.08, 0.37, 0.137]} r={0.007} mat={gloss(BLOOD)} shadow={false} />
      {scope ? (
        <>
          <Tube name="scope" r={0.011} mat={clay(INKY.dark, { rough: 0.4 })} pts={[[-0.075, 0.49, -0.03], [-0.095, 0.45, 0.07], [-0.07, 0.3, 0.145], [0, 0.2, 0.155], [0.07, 0.3, 0.145], [0.095, 0.45, 0.07], [0.075, 0.49, -0.03]]} />
          <Ball at={[0, 0.19, 0.163]} r={[0.03, 0.03, 0.012]} mat={metal()} />
        </>
      ) : null}
    </>
  );
};
const DOC: ToyLook = { top: "#FFFFFF", legs: "#6C7A9C", logo: false };

// ================================================================ times
const times = (S: Timeline) => ({
  wr: S.at("hook", "կնճռոտվեցին"), seems: S.at("hook", "Թվում"), skin0: S.at("hook", "մաշկը"), drink: S.at("hook", "ներծծել"), swell: S.at("hook", "ուռել"), but: S.at("hook", "Բայց"), body: S.at("hook", "մարմինդ"), make: S.at("hook", "ստեղծում"),
  mother: S.beat("mother"), bathe: S.at("mother", "որ", 0), few: S.at("mother", "մի"), not: S.at("mother", "չի"), nv: S.at("mother", "նյարդը"), dmg: S.at("mother", "վնասված"), op: S.at("mother", "Վիրահատ"), folds: S.at("mother", "կնճիռները"), slow: S.at("mother", "կամաց"), ret: S.at("mother", "վերադարձան"),
  nerve: S.beat("nerve"), n24: S.at("nerve", "24"), none: S.at("nerve", "ոչ"), cut: S.at("nerve", "կտրված"), sm: S.at("nerve", "չկնճռոտվեց"), only: S.at("nerve", "Միայն"), notE: S.at("nerve", "չի"),
  vess: S.beat("vessels"), vNerve: S.at("vessels", "նյարդը"), narrow: S.at("vessels", "նեղացնում"), vessel: S.at("vessels", "անոթները"), blood: S.at("vessels", "արյունը"), quarter: S.at("vessels", "քառորդով"), pad: S.at("vessels", "բարձիկը"), empty: S.at("vessels", "դատարկվում"), vskin: S.at("vessels", "մաշկը"), vfold: S.at("vessels", "ծալվում"), like: S.at("vessels", "ինչպես"), raisin: S.at("vessels", "չամիչ"),
  tread: S.beat("tread"), why: S.at("tread", "ինչի՞"), maybe: S.at("tread", "Գուցե"), tyre: S.at("tread", "անվադողի"), wat: S.at("tread", "ջուրը"), out: S.at("tread", "հեռացնում"), slip: S.at("tread", "մատդ"), n20: S.at("tread", "20"), and: S.at("tread", "և"), p12: S.at("tread", "12"), less: S.at("tread", "քիչ"),
  twist: S.beat("twist"), berlin: S.at("twist", "Բեռլինում"), n40: S.at("twist", "40"), lvl: S.at("twist", "կնճիռները"), nohelp: S.at("twist", "չօգնեցին"), then: S.at("twist", "Հետո"), london: S.at("twist", "Լոնդոնում"), n500: S.at("twist", "500"), w3: S.at("twist", "կնճռոտ"), lessF: S.at("twist", "ավելի", 1), justWet: S.at("twist", "ուղղակի"),
  race: S.beat("race"), who: S.at("race", "ո՞ւմ"), one: S.at("race", "Մեկին"), m2: S.at("race", "2"), other: S.at("race", "մյուսին"), m37: S.at("race", "37"), both: S.at("race", "երկուսն"),
  close: S.beat("closing"), cBody: S.at("closing", "մարմինդ"), know: S.at("closing", "գիտենք"), butW: S.at("closing", "Իսկ"), argue: S.at("closing", "վիճում"),
});
type Tm = ReturnType<typeof times>;
type Shot3 = React.FC<{ t: number; T: Tm }>;

// ================================================================ shots
const HS = 0.33;
const HERO_D: V3 = [-0.1, 1, 0.2];
const HERO_POSE = (t: number, face: ToyPose["face"], o: ToyPose = {}): ToyPose => soak({
  arms: [{ to: [-0.42, 0.97 + 0.01 * Math.sin(t * 1.7), 0.35], pole: [-1, -0.7, 0] }, { to: [0.36, 0.88, 0.24], pole: [1, -0.4, -0.3] }], face, head: { yaw: -0.34, pitch: -0.05 }, ...o,
}, 0.36);
// the bather and the big hand: the first picture, the wrong idea (the tips drink and blow up), the signal from the body; later the start of the inside view, the question, the answer
const Bath: Shot3 = ({ t, T }) => {
  const hook = t < T.mother.start, inn = t >= T.vess.start - 0.2 && t < T.narrow + 0.5, why = t >= T.tread.start - 0.2 && t < T.maybe, end = t >= T.close.start - 0.2;
  const drink = hook && t > T.seems - 0.3 && t < T.but + 0.6, sig = hook && t >= T.but;
  const wet = hook ? ramp(t, T.skin0 - 0.1, 1.2) * (1 - ramp(t, T.but, 0.35)) : 0;
  const swell = hook ? clamp01(0.12 * wet + 0.88 * pop(t, T.swell - 0.12, 9, 0.4) * (1 - ramp(t, T.but - 0.12, 0.22))) * (t > T.but + 0.15 ? 0 : 1) : 0;
  const line = sig ? ramp(t, T.body - 0.15, 1.0, (x) => x) : end ? 1 : 0;
  const k = hook ? (t < T.but ? (0.85 + 0.15 * ramp(t, T.wr - 0.1, 0.4)) * (1 - ramp(t, T.skin0 - 0.2, 0.9)) : ramp(t, T.make - 0.25, 0.75)) : inn ? 0 : 1;
  const face: ToyPose["face"] = drink ? { eyes: 1, brow: 1, open: 0.3 + 0.7 * clamp01(swell), look: [-1, 0.9], blush: 0.5 } : sig ? { eyes: 1, brow: 0.6, look: [-1, 0.9], smile: 0.5, open: line > 0.95 ? 0.3 : 0 } : hook ? { eyes: 1, brow: 1, open: 0.5, look: [-1, 0.8], blush: 0.5 } : inn ? { eyes: 0.15, smile: 0.9, blush: 0.6 } : why ? { eyes: 1, brow: 1, worry: 0.3, look: [-1, 0.9], smile: -0.4 } : { eyes: 1, look: [-1, 0.9], smile: 0.9, blush: 0.5 };
  const turn = 0.14 * Math.sin(t * 1.3);
  const pose = HERO_POSE(t, face, why ? { head: { yaw: -0.34, pitch: -0.02, roll: 0.13 } } : {});
  const at = onArm(pose, 0, HS, HERO_D), n: V3 = [0.12 + turn, -0.18, 1];
  const Z = -0.42;
  const hand: V3 = add(add(at, nrm(HERO_D), HS * 0.42), [0, 0, Z]), tips: V3 = add(add(at, nrm(HERO_D), HS * 0.95), [0.02, 0, Z]);
  const view = shotAt(t, [
    { at: 0, c: [-0.2, 1.335, -0.1], h: 1.04, yaw: 0.05, pitch: 0.1, fov: 40 }, { at: 0.15, dur: 2.2, c: [-0.23, 1.35, -0.1], h: 0.98, yaw: -0.08, fov: 40 }, { at: T.wr - 0.45, dur: 1.2, c: [hand[0] + 0.02, hand[1] + 0.06, hand[2]], h: 0.64, yaw: 0.05, fov: 40 },
    { at: T.seems - 0.1, dur: 0.9, c: [tips[0], tips[1] - 0.06, tips[2]], h: 0.56, yaw: -0.05, fov: 40 }, { at: T.but - 0.05, dur: 1.2, c: [-0.17, 1.2, -0.1], h: 1.14, yaw: -0.14, pitch: 0.08, fov: 36 }, { at: T.but + 1.2, dur: 1.6, c: [-0.2, 1.25, -0.1], h: 1.0, yaw: 0.08, pitch: 0.08, fov: 36 },
    { at: T.vess.start - 0.25, c: [-0.17, 1.2, -0.1], h: 1.15, yaw: 0.2, fov: 36 }, { at: T.vess.start, dur: 0.9, c: [tips[0], tips[1] + 0.02, tips[2]], h: 0.34, yaw: 0.3, fov: 36 },
    { at: T.tread.start - 0.25, c: [-0.19, 1.24, -0.1], h: 1.14, yaw: 0.22, pitch: 0.08, fov: 36 }, { at: T.tread.start, dur: 2.4, c: [-0.22, 1.29, -0.1], h: 0.98, yaw: -0.02, fov: 36 },
    { at: T.close.start - 0.25, c: [-0.18, 1.24, -0.1], h: 1.16, yaw: -0.2, pitch: 0.1, fov: 36 }, { at: T.close.start, dur: 3.2, c: [-0.22, 1.29, -0.1], h: 0.98, yaw: 0.08, pitch: 0.06, fov: 36 },
  ]);
  const J = joints(pose), A = J.arms[0], hd = J.head;
  // from the head down behind the cheek, over the shoulder and along the arm
  const path: V3[] = [[hd.x - 0.15, hd.y + 0.13, hd.z + 0.13], [hd.x - 0.205, hd.y + 0.02, hd.z + 0.06], [hd.x - 0.19, hd.y - 0.1, hd.z + 0.03], [hd.x - 0.12, hd.y - 0.2, 0.06], [A.sh.x + 0.02, A.sh.y + 0.045, 0.062], [(A.sh.x + A.mid.x) / 2, (A.sh.y + A.mid.y) / 2 + 0.01, (A.sh.z + A.mid.z) / 2 + 0.068], [A.mid.x + 0.015, A.mid.y + 0.005, A.mid.z + 0.062], [A.end.x + 0.02, A.end.y - 0.04, A.end.z + 0.05]];
  const arm = clamp01(line * 1.7), inHand = clamp01(line * 1.7 - 0.7);
  const glow = line > 0 ? 0.6 + 0.3 * Math.sin(t * 7) : 0;
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={1.9} floor={false} light={2.6} keyDir={[3.6, 5.2, 3.4]}>
        <Bathroom t={t} />
        <Toy at={[0, 0, Z]} look={HERO} pose={pose} onHead={line > 0 ? <Ball at={[-0.075, 0.135, 0.135]} r={[0.07, 0.045, 0.045]} mat={fade(NERVE, 0.8 * glow, { emissive: NERVE, glow: 1 })} shadow={false} /> : undefined}>
          <BigHand at={at} d={HERO_D} n={n} s={HS} k={k} swell={swell} glass={line > 0} tint={wet > 0.02 ? Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, ["#F7CBA6", "#E9CDB9", "#D8CFCF", "#C6D3E6", "#B5D6F6"][Math.round(wet * 4)]])) : {}}>
            {inHand > 0 ? <HandNerves on={inHand} pulse={line >= 1 ? t : undefined} vessels={end ? ramp(t, T.cBody - 0.2, 0.8) : 0} /> : null}
          </BigHand>
          {arm > 0 ? <Tube name={end ? "sig-e" : "sig-s"} pts={once(`path|${end}`, () => path)} r={0.017} to={arm} mat={wireMat(NERVE, 0.8)} shadow={false} /> : null}
          {/* water flies into the tips */}
          {drink ? Array.from({ length: 20 }, (_, i) => {
            const q = (t - (T.skin0 - 0.45 + i * 0.09)) / 0.6;
            if (q <= 0 || q >= 1) return null;
            const near = handP(at, HERO_D, n, HS, tipP(i % 5, 0.45 + 0.3 * random(`du${i}`), 0.9)), a = i * 2.4;
            return drop(mix(add(near, [0.22 * Math.sin(a), 0.1 * Math.cos(a) - 0.12, 0.2]), near, q * q), 0.017 * clamp01(q * 6) * (1 - 0.5 * ss(0.75, 1, q)), i);
          }) : null}
        </Toy>
        <Steam t={t} />
        {end ? <Tick at={[hand[0] + 0.31, hand[1] + 0.24, hand[2]]} s={0.62 * pop(t, T.know - 0.05)} /> : null}
      </Studio>
      {why ? <Tag p={[hand[0] + 0.33, hand[1] + 0.2, hand[2]]} view={view} on={pop(t, T.why - 0.05)} bg="#FFD43B" size={84}>?</Tag> : null}
      {drink ? <Tag x={540} y={262} on={pop(t, T.swell - 0.05) * (1 - ramp(t, T.but - 0.1, 0.2))} bg={WATER} ink="#fff" size={56}>ուռե՞լ են</Tag> : null}
      {sig ? <Tag x={690} y={262} on={pop(t, T.body + 0.05)} bg={NERVE} size={48}>ազդանշան</Tag> : null}
    </>
  );
};

const Office: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.02, 1.28, 0], h: 2.05, yaw: 0.22, pitch: 0.06 }, { at: T.mother.start - 0.1, dur: 2.2, c: [0.02, 1.32, 0], h: 1.8, yaw: -0.05 }]);
  const g = Math.sin(t * 6);
  const b = pop(t, T.mother.start + 0.08);
  return (
    <Studio view={view} at={[0, 0.9, 0]} area={2.2} floor={false}>
      <RBox at={[0, 1.8, -1.3]} size={[8, 4, 0.1]} r={0.02} mat={clay("#E2EEE6", { rough: 0.9 })} shadow={false} />
      <RBox at={[0, -0.05, 6]} size={[8, 0.1, 16]} r={0.02} mat={clay("#EAD3B8", { rough: 0.6 })} />
      {/* a cabinet with a red cross, an eye chart */}
      <RBox at={[1.12, 1.62, -1.17]} size={[0.62, 0.62, 0.16]} r={0.04} mat={clay("#FFFFFF", { rough: 0.5 })} />
      <RBox at={[1.12, 1.62, -1.08]} size={[0.3, 0.1, 0.02]} r={0.01} mat={gloss(BLOOD)} /><RBox at={[1.12, 1.62, -1.08]} size={[0.1, 0.3, 0.02]} r={0.01} mat={gloss(BLOOD)} />
      <Toy at={[-0.52, 0, 0]} yaw={0.85} look={{ top: "#E4738F", hair: "#6B3A2E", style: "bun", legs: "#4A5578", logo: false }} pose={{ arms: [{ to: [-0.12, 1.13 + 0.05 * g, 0.34], pole: [-1, -0.6, 0] }, { to: [0.16, 1.22 - 0.05 * g, 0.36], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: -0.03 }, face: { open: 0.25 + 0.3 * Math.abs(Math.sin(t * 9)), brow: 0.8, worry: 0.5, eyes: 1 } }} />
      <Toy at={[0.55, 0, 0]} yaw={-0.8} look={{ ...DOC, hair: "#8D8D95" }} pose={{ arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.05, 1.36, 0.22], pole: [1, -0.9, 0.1] }], head: { pitch: 0.05 + 0.05 * Math.sin(t * 4), yaw: -0.05 }, face: { eyes: 1, brow: 0.6, smile: 0.2 } }} onTorso={<Coat scope />} />
      {/* what she tells: a hand, two smooth fingers */}
      <group position={[-0.02, 2.02, 0.1]} scale={Math.max(0.01, b)}>
        <Ball at={[0, 0, 0]} r={[0.36, 0.29, 0.1]} mat={clay("#FFFFFF", { rough: 0.6 })} />
        <Ball at={[-0.35, -0.2, -0.02]} r={0.052} mat={clay("#FFFFFF", { rough: 0.6 })} />
        <BigHand at={[-0.01, -0.03, 0.12]} s={0.185} k={[1, 1, 0, 0, 1]} tint={{ 2: "#CFC9E2", 3: "#CFC9E2" }} />
      </group>
    </Studio>
  );
};

// the boy in the bath; from the whole room into the palm and out again
const KID = 0.7;
const Boy: Shot3 = ({ t, T }) => {
  const glassy = t > T.nv - 0.25;
  const mend = ramp(t, T.op + 0.1, 0.8, (x) => x);
  const back = clamp01((t - T.folds + 0.1) / (T.ret + 0.3 - T.folds));
  const happy = ramp(t, T.slow, 0.5);
  const D: V3 = [-0.14, 1, 0.16];
  const pose: ToyPose = soak({ arms: [{ to: [-0.37, 1.4, 0.3], pole: [-1, -0.7, 0] }, { to: [0.33, 1.12, 0.26], pole: [1, -0.4, -0.3] }], head: { yaw: -0.3, pitch: -0.03 }, face: happy > 0.5 ? { smile: 1, eyes: t > T.ret ? 0.12 : 1, look: [-0.8, 0.6], blush: 0.9 } : { eyes: 1, brow: 0.7, worry: 0.7, smile: -0.4, look: [-0.8, 0.6] } }, 0.42, KID);
  const S = 0.3;
  const at = onArm(pose, 0, S, D);
  const Z = -0.35;
  const c: V3 = add(mul(add(at, nrm(D), S * 0.42), KID), [0, 0, Z]);
  const w: V3 = add(mul(add(at, nrm(D), -S * 0.95), KID), [0, 0, Z]); // the wrist, where she holds it
  const view = shotAt(t, [
    { at: 0, c: [-0.3, 0.92, -0.1], h: 1.75, yaw: 0.28, pitch: 0.16, fov: 32 }, { at: T.bathe - 0.1, dur: 1.3, c: [-0.28, 0.95, -0.1], h: 1.6, yaw: 0.12, pitch: 0.14, fov: 32 },
    { at: T.few - 0.35, dur: 1.0, c: [c[0] + 0.03, c[1] + 0.03, c[2]], h: 0.58, yaw: 0.04, pitch: 0.05, fov: 32 }, { at: T.not + 0.6, dur: 5, c: [c[0] + 0.03, c[1], c[2]], h: 0.55, yaw: -0.12, pitch: 0.04, fov: 32 },
    { at: T.slow + 0.1, dur: 1.4, c: [-0.24, 1.05, -0.15], h: 1.02, yaw: 0.06, pitch: 0.08, fov: 32 },
  ]);
  const kid = (q: V3): V3 => add(mul(handP(at, D, [0.06, -0.12, 1], S, q), KID), [0, 0, Z]);
  // the mother's hand on his wrist, in her own frame
  const MY = 1.1, MA: V3 = [-0.88, 0, w[2] - 0.14];
  const hold: V3 = [(w[0] - 0.03 - MA[0]) * Math.cos(MY) - (w[2] - MA[2]) * Math.sin(MY), w[1] - 0.02, (w[0] - 0.03 - MA[0]) * Math.sin(MY) + (w[2] - MA[2]) * Math.cos(MY)];
  return (
    <>
      <Studio view={view} at={[-0.1, 0.8, 0]} area={1.7} floor={false} light={2.4}>
        <Bathroom t={t} wall="#D3E4F3" />
        <Toy at={[0, 0, Z]} scale={KID} look={{ top: "#5B8DEF", sleeve: SKIN, hair: "#C9974F", logo: false }} pose={pose}>
          <BigHand at={at} d={D} n={[0.06, -0.12, 1]} s={S} k={[1, 1, back > 0 ? 1 : 0, back > 0 ? 1 : 0, 1]} front={[1, 1, back, back, 1]} glass={glassy}>
            {glassy ? <HandNerves on={ramp(t, T.nv - 0.2, 0.5)} cut={[2, 3]} mend={mend} pulse={t} /> : null}
            {mend > 0.6 ? [2, 3].map((i) => [-0.028, 0.028].map((o) => { const p = along(`hw${i}`, HAND_WIRE(i), 0.57 + o); return <Seg key={`${i}${o}`} a={[p[0] - 0.045, p[1] + 0.012, p[2] + 0.018]} b={[p[0] + 0.045, p[1] - 0.012, p[2] + 0.018]} r={0.0085} mat={clay("#FFFFFF")} shadow={false} />; })) : null}
          </BigHand>
        </Toy>
        {/* the mother kneels at the tub and holds his wrist */}
        <Toy at={MA} yaw={MY} look={{ top: "#E4738F", hair: "#6B3A2E", style: "bun", legs: "#4A5578", logo: false }} pose={{ hip: -0.36, lean: 0.36, feet: [{ p: [-0.1, 0.03, -0.36], pitch: 1.2 }, { p: [0.1, 0.03, -0.36], pitch: 1.2 }],
          arms: [{ to: [-0.05, 0.75, 0.42], pole: [-1, -0.6, 0] }, { to: hold, pole: [1, -0.8, 0] }], head: { yaw: -0.15, pitch: -0.25 }, face: happy > 0.5 ? { smile: 1, eyes: 1, blush: 0.8 } : { eyes: 1, brow: 0.8, worry: 0.8, smile: -0.5 } }} />
        <Steam t={t} />
      </Studio>
      <Call p={kid(tipP(2, 0.55, 1))} view={view} x={330} y={300} on={pop(t, T.not) * (1 - ramp(t, T.nv - 0.3, 0.2))} bg={SMOOTH} ink="#fff" size={50}>հարթ մատներ</Call>
      <Call p={kid(along("hw3", HAND_WIRE(3), 0.84))} view={view} x={300} y={300} on={pop(t, T.nv) * (1 - ramp(t, T.slow - 0.2, 0.2))} bg={NERVE} size={54}>նյարդ</Call>
    </>
  );
};

const Clinic: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.05, 1.0, 0.1], h: 1.9, yaw: 0.35, pitch: 0.2 }, { at: T.nerve.start - 0.1, dur: 1.2, c: [0.0, 1.0, 0.1], h: 1.65, yaw: 0.12, pitch: 0.22 }]);
  return (
    <Studio view={view} at={[0, 0.8, 0]} area={2} floor={false}>
      <RBox at={[0, 1.8, -1.5]} size={[8, 4, 0.1]} r={0.02} mat={clay("#DDE7F2", { rough: 0.9 })} shadow={false} />
      <RBox at={[0, -0.05, 6]} size={[8, 0.1, 16]} r={0.02} mat={clay("#E9E2D8", { rough: 0.6 })} />
      <Table at={[0, 0, 0.2]} w={1.5} />
      <Bowl at={[-0.14, 0.74, 0.18]} s={1.35} color="#BFE3EA" />
      <Toy at={[-0.14, 0, -0.34]} look={{ top: "#8FB4E3", hair: "#2C2430", style: "short", logo: false }} pose={{ hip: -0.3, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.06, 0.94, 0.47], pole: [-1, -0.3, 0] }, { to: [0.24, 0.8, 0.36], pole: [1, -0.4, 0] }], head: { pitch: 0.25 }, face: { eyes: 1, look: [0, -0.8], smile: 0.3 } }} />
      <Toy at={[0.62, 0, -0.2]} yaw={-0.55} look={{ ...DOC, hair: "#8A5A35", style: "bob" }} pose={{ arms: [{ to: [-0.06, 1.1, 0.3], pole: [-1, -0.8, 0] }, { to: [0.12, 1.13 + 0.02 * Math.sin(t * 9), 0.31], pole: [1, -0.8, 0] }], head: { pitch: 0.22, yaw: -0.15 }, face: { eyes: 1, look: [-0.3, -0.8], smile: 0.4 } }} onTorso={<Coat />}>
        <group position={[0.02, 1.13, 0.35]} rotation={[-0.75, 0, 0]}>
          <RBox at={[0, 0, 0]} size={[0.27, 0.35, 0.016]} r={0.008} mat={clay(INKY.wood)} />
          <RBox at={[0, -0.01, 0.011]} size={[0.235, 0.3, 0.006]} r={0.003} mat={clay("#FFFFFF")} />
        </group>
      </Toy>
    </Studio>
  );
};

// 24 patients: a hand each over a basin; the folds come everywhere but on the fingers of the cut nerve
const Hands24: Shot3 = ({ t, T }) => {
  const k = q20(ramp(t, T.none - 0.5, 1.6));
  const view = shotAt(t, [{ at: 0, c: [0, 1.62, -0.1], h: 2.3, yaw: 0.3, pitch: 0.18 }, { at: T.n24 - 0.15, dur: 1.5, c: [0, 1.86, 0], h: 4.15, yaw: 0.1, pitch: 0.14 }, { at: T.none + 0.2, dur: 4.5, c: [0, 1.86, 0], h: 4.0, yaw: -0.12, pitch: 0.1 }]);
  const flash = during(t, T.sm - 0.1, T.sm + 1.2);
  return (
    <>
      <Studio view={view} at={[0, 1.4, 0]} area={2.9} floor={false} light={2.3}>
        <RBox at={[0, 2, -1.2]} size={[9, 6, 0.1]} r={0.02} mat={clay("#E6EEF5", { rough: 0.9 })} shadow={false} />
        {[0, 1, 2, 3].map((r) => <RBox key={r} at={[0, 0.0 + r * 0.98, -0.45 + 0.02 * r]} size={[4.5, 0.05, 0.85]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}
        {Array.from({ length: 24 }, (_, i) => {
          const c = i % 6, r = Math.floor(i / 6);
          const p = pop(t, T.n24 - 0.35 + 0.035 * i, 9, 0.6);
          if (p <= 0.01) return null;
          const x = (c - 2.5) * 0.71, y = 0.03 + r * 0.98;
          return (
            <group key={i} position={[x, y, -0.35]}>
              <Bowl at={[0, 0, 0]} s={1.35 * Math.min(1, p)} color={["#BFE3EA", "#F7D9C4", "#D8E8C8", "#E6D3F0"][(c + r) % 4]} />
              <group position={[0, 0.34 * p + 0.1, 0]} rotation={[-0.04, 0.12 * Math.sin(t * 1.3 + i), 0.05 * Math.sin(i * 2.1)]} scale={[(i % 2 ? -1 : 1) * 0.29 * p, 0.29 * p, 0.29 * p]}>
                <mesh geometry={miniHand((c * 2 + r * 3) % 4, k)} material={foldClay("#FFFFFF")} castShadow receiveShadow position={[0, 0.2, 0]} />
              </group>
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n24) * (1 - ramp(t, T.cut - 0.3, 0.2))} size={54}>24 հիվանդ</Tag>
      <Tag x={540} y={236} on={pop(t, T.cut - 0.1) * (1 + 0.1 * flash)} bg={SMOOTH} ink="#fff" size={46}>կտրված նյարդ՝ հարթ մատ</Tag>
    </>
  );
};

// water alone: a hand lies in a bowl; drops fall on the two fingers with the cut nerve and nothing happens
const OnlyWater: Shot3 = ({ t, T }) => {
  const at: V3 = [0.02, 0.43, 0.12], d: V3 = [-0.12, 0.12, -1], n: V3 = [0, 1, 0.12], S = 0.54;
  const view = shotAt(t, [{ at: 0, c: [0.02, 0.45, -0.06], h: 1.75, yaw: 0.3, pitch: 0.75, fov: 32 }, { at: T.only - 0.15, dur: 1.7, c: [0.0, 0.5, -0.2], h: 1.3, yaw: -0.02, pitch: 0.92, fov: 32 }]);
  return (
    <>
      <Studio view={view} at={[0, 0.4, 0]} area={1.8} floor={false}>
        <RBox at={[0, -0.05, 5]} size={[8, 0.1, 18]} r={0.02} mat={clay("#E9D6BC", { rough: 0.6 })} />
        <Lathe at={[0, 0, 0]} name="bigbowl" pts={[[0, 0], [0.45, 0.01], [0.74, 0.18], [0.86, 0.5], [0.9, 0.54], [0.84, 0.545], [0.78, 0.46], [0.68, 0.2], [0.4, 0.08], [0, 0.07]]} mat={gloss("#FFFFFF")} />
        <mesh position={[0, 0.25, 0]} material={gloss("#8FD0F2", { rough: 0.1 })} receiveShadow><cylinderGeometry args={[0.76, 0.62, 0.26, 64]} /></mesh>
        <BigHand at={at} d={d} n={n} s={S} k={[1, 0, 0, 1, 1]} tint={{ 1: "#B5B0CC", 2: "#B5B0CC" }} glass cuff="#8FB4E3"><HandNerves cut={[1, 2]} pulse={t} /></BigHand>
        {/* the water covers half of it */}
        <mesh position={[0, 0.475, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#4FB3F2", { opacity: 0.42, rough: 0.04, coat: 1, env: 1.2 })}><circleGeometry args={[0.795, 64]} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const f = i % 2 ? 2 : 1, p = handP(at, d, n, S, tipP(f, 0.55, 1.02)), q = (t - (T.only - 0.15 + 0.38 * i)) / 0.3, r = (q - 1) / 1.6;
          return (
            <React.Fragment key={i}>
              {q > 0 && q < 1 ? drop([p[0], p[1] + 0.75 * (1 - q * q), p[2]], 0.05, `d${i}`) : null}
              {r > 0 && r < 1 ? <mesh position={[p[0], 0.482, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.06 + 0.2 * r} material={clay("#FFFFFF", { opacity: Math.round(0.8 * (1 - r) * 20) / 20 })}><ringGeometry args={[0.86, 1, 48]} /></mesh> : null}
              {r > 0 && r < 0.5 ? [0, 1, 2, 3, 4].map((j) => <Ball key={j} at={[p[0] + Math.cos(j * 1.26) * 0.16 * r * 2, p[1] + 0.02 + 0.32 * r * (1 - 2 * r), p[2] + Math.sin(j * 1.26) * 0.16 * r * 2]} r={0.014} mat={gloss(WATER)} shadow={false} />) : null}
            </React.Fragment>
          );
        })}
      </Studio>
      <Tag x={540} y={250} on={pop(t, T.only)} bg={WATER} ink="#fff" size={54}>միայն ջուր</Tag>
      <Call p={handP(at, d, n, S, tipP(2, 0.7, 1))} view={view} x={300} y={430} on={pop(t, T.notE - 0.05)} bg={SMOOTH} ink="#fff" size={48}>հարթ</Call>
    </>
  );
};

// the hand round the cut finger (its middle one), palm down, fingers to us
const CUT_S = 7.85;
const CUT_AT = (() => {
  const b = BONES[2], q = basis([0, 0, 1], [0, -1, 0]).multiply(basis(b.D[2].d, b.D[2].n).invert());
  const j = new THREE.Vector3(...b.J[2]).multiplyScalar(CUT_S).applyQuaternion(q);
  return { q, p: [-j.x, -j.y, -1.95 - j.z] as V3 };
})();
const Inside: Shot3 = ({ t, T }) => {
  const open = ramp(t, T.vNerve + 0.35, 0.6);
  const narrow = ramp(t, T.narrow + 0.1, 1.5);
  const few = ramp(t, T.quarter - 0.3, 0.8);
  const pad = ramp(t, T.empty - 0.5, 1.3);
  const k = 0.12 * pad + 0.88 * ramp(t, T.vskin - 0.1, 1.2);
  const pulse = (((t - T.vNerve) / 0.9) % 1) * 0.62;
  const view = shotAt(t, [
    { at: 0, c: [0, -0.3, -4.5], h: 14, yaw: 0.55, pitch: 0.42 }, { at: T.vNerve - 0.05, dur: 1.0, c: [0, -0.02, 0], h: 2.95, yaw: 0.36, pitch: 0.2 },
    { at: T.vessel - 0.3, dur: 3.6, c: [0, -0.1, 0], h: 2.6, yaw: -0.16, pitch: 0.1 }, { at: T.pad - 0.3, dur: 2.2, c: [0, -0.28, 0], h: 2.1, yaw: 0.1, pitch: 0.02 }, { at: T.vskin - 0.4, dur: 1.5, c: [0, -0.12, 0], h: 2.6, yaw: 0.24, pitch: 0.12 },
  ]);
  return (
    <>
      <Studio view={view} at={[0, 0, -1]} area={4.2} floor={false} light={2.3} keyDir={[2.6, 5.2, 5.4]}>
        <group position={CUT_AT.p} quaternion={CUT_AT.q} scale={CUT_S}><HandBody k={q20(k)} hide={[2]} /></group>
        <FingerCut narrow={narrow} few={few} pad={pad} k={k} run={(t - T.vess.start) * 0.055} pulse={pulse} squeeze={narrow * (0.6 + 0.4 * Math.sin(t * 6))} />
        {/* the cut-off end slides away */}
        {open < 0.98 ? <group position={[1.9 * open, 0.9 * open, 0.06 + 2.6 * open]} rotation={[0, 0.5 * open, 0]}><mesh geometry={capGeo()} material={foldClay(SKIN, { side: THREE.DoubleSide })} castShadow /></group> : null}
      </Studio>
      <Call p={along("nrvc", NRV, 0.3)} view={view} x={250} y={400} on={pop(t, T.narrow + 0.4) * (1 - ramp(t, T.blood, 0.25))} bg={NERVE} size={50}>նյարդ</Call>
      <Call p={along("arcc", ARC, 0.7)} view={view} x={820} y={1030} on={pop(t, T.narrow + 0.8) * (1 - ramp(t, T.blood, 0.25))} bg={BLOOD} ink="#fff" size={50}>անոթ</Call>
      <Tag x={540} y={236} on={pop(t, T.quarter - 0.15) * (1 - ramp(t, T.pad - 0.2, 0.25))} bg={BLOOD} ink="#fff" size={52}>արյունը՝ մոտ ¼ պակաս</Tag>
      <Call p={[0.2, -0.7, 0.08]} view={view} x={770} y={1050} on={pop(t, T.pad) * (1 - ramp(t, T.vskin - 0.2, 0.25))} bg="#FFFFFF" size={50}>բարձիկ</Call>
    </>
  );
};

const Raisin: Shot3 = ({ t, T }) => {
  const k = ramp(t, T.like + 0.15, T.raisin - T.like + 0.5, (x) => x);
  const kk = q20(k);
  const view = shotAt(t, [{ at: 0, c: [-0.02, 1.12, 0], h: 2.5, yaw: 0.22, pitch: 0.08 }, { at: T.like - 0.2, dur: 2.6, c: [-0.2, 1.16, 0], h: 2.05, yaw: -0.1, pitch: 0.05 }]);
  const c = new THREE.Color("#8E5BB5").lerp(new THREE.Color("#6B3524"), kk);
  const at: V3 = [0.62, 0.72, 0];
  return (
    <Studio view={view} at={[0, 0.8, 0]} area={2.1} floorY={-0.2} fog={[7, 14]}>
      {/* a bunch: one grape beside the index finger, two more behind */}
      <group position={[-0.62, 1.68 - 0.02 * k, 0.12]} rotation={[0.1, 0.35 * Math.sin(t * 0.9), 0.06]}>
        <mesh geometry={grapeGeo(kk)} material={foldClay(`#${c.getHexString()}`, { rough: Math.round((0.22 + 0.4 * k) * 10) / 10, coat: Math.round((0.8 - 0.6 * k) * 10) / 10 })} scale={0.37} castShadow receiveShadow />
        <Tube name="stem" pts={[[0, 0.36, 0], [0.01, 0.52, 0], [0.1, 0.66, -0.02], [0.32, 0.78, -0.06]]} r={0.026} mat={clay("#8A6B3A", { rough: 0.9 })} />
        <Ball at={[-0.14, 0.58, 0.0]} r={[0.2, 0.035, 0.13]} rot={[0.4, 0.2, 0.45]} mat={clay("#6FA24A", { rough: 0.7 })} />
      </group>
      <BigHand at={at} d={[-1, 0.1, 0.05]} n={[0.08 * Math.sin(t), -0.05, 1]} s={0.98} k={kk} cuff={INKY.teal} />
    </Studio>
  );
};

// the grooves of a tyre, the folds of a fingertip on wet glass: the same water, the same way out - maybe
const Tread: Shot3 = ({ t, T }) => {
  const S = 0.92, at: V3 = [0.8, 0.02, 0.05], d: V3 = [-0.03, 1, 0], n: V3 = [0, 0, 1];
  const flow = ramp(t, T.wat - 0.5, 0.6);
  const hold = ramp(t, T.slip - 0.1, 0.25) * (1 - ramp(t, T.slip + 0.45, 0.12));
  const slide = 0.1 * ramp(t, T.slip - 0.1, 0.55, (x) => x);
  const spin = (t - T.maybe) * 2.3;
  const view = shotAt(t, [{ at: 0, c: [-0.3, 0.8, 0], h: 2.6, yaw: 0.3, pitch: 0.18 }, { at: T.maybe - 0.1, dur: 1.3, c: [0.08, 0.78, 0], h: 2.65, yaw: 0.05, pitch: 0.12 }, { at: T.tyre + 0.4, dur: 1.6, c: [0.1, 0.8, 0], h: 2.45, yaw: -0.08, pitch: 0.1 }, { at: T.out - 0.1, dur: 1.4, c: [0.72, 1.06, 0.1], h: 1.2, yaw: -0.12, pitch: 0.04 }]);
  const q: V3 = handP(at, d, n, S, add(tipP(2, 0.5, 1.05), [0, 0, 0]));
  return (
    <>
      <Studio view={view} at={[0, 0.5, 0]} area={2.4} floor={false}>
        <RBox at={[-2.45, -0.09, -0.6]} size={[4.9, 0.12, 4.4]} r={0.03} mat={gloss("#8FA2B8", { rough: 0.12 })} />
        <mesh position={[-0.75, -0.022, 0.55]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.75, 1.0, 1]} material={gloss("#5CB8F0", { rough: 0.05 })}><circleGeometry args={[1, 60]} /></mesh>
        {/* the tyre rolls towards us through the puddle; its grooves carry the water away */}
        <group position={[-0.75, 0.84, -0.15]} rotation={[0, 0.3, 0]} scale={0.86}>
          <group rotation={[spin, 0, 0]}>
            <mesh geometry={tyreGeo()} material={foldClay("#4A4655", { rough: 0.6 })} castShadow receiveShadow />
            <mesh rotation={[0, 0, Math.PI / 2]} material={clay("#9BA4B0", { rough: 0.45 })}><cylinderGeometry args={[0.65, 0.65, 0.71, 48]} /></mesh>
            {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.35, 0.38 * Math.sin(i * 1.257), 0.38 * Math.cos(i * 1.257)]} rotation={[0, 0, Math.PI / 2]} material={clay("#4A4655")}><cylinderGeometry args={[0.13, 0.13, 0.03, 24]} /></mesh>)}
            <Ball at={[-0.355, 0, 0]} r={[0.05, 0.1, 0.1]} mat={metal()} />
          </group>
          {flow > 0.1 ? GROOVES.map((x, i) => [0, 1, 2].map((j) => { const u = (((t * 0.75 + j / 3 + i * 0.13) % 1) + 1) % 1; return <mesh key={`${i}${j}`} position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={WET()}><torusGeometry args={[0.962, 0.024 * Math.sin(Math.PI * clamp01(u * 0.92 + 0.08)), 10, 24, 0.42]} /></mesh>; }).map((m, j) => { const u = (((t * 0.75 + j / 3 + i * 0.13) % 1) + 1) % 1; return <group key={j} rotation={[1.45 - 2.1 * u, 0, 0]}>{m}</group>; })) : null}
          {Array.from({ length: 14 }, (_, i) => { const u = (t * 1.5 + random(`sp${i}`)) % 1, s = i % 2 ? 1 : -1; return <Ball key={i} at={[s * (0.36 + 0.75 * u), -0.93 + 1.3 * u * (1 - u) * (0.5 + random(`sq${i}`)), 0.35 + 0.5 * u * random(`sr${i}`)]} r={0.035 * flow * (1 - 0.6 * u)} mat={WET()} shadow={false} />; })}
        </group>
        {/* a hand pressed on wet glass, seen through it */}
        <BigHand at={at} d={d} n={n} s={S} k={1} cuff={INKY.teal}><HandWater t={t} fingers={[1, 2, 3, 4]} on={flow} r={0.018} /></BigHand>
        <group position={[0.76, 0.98 - slide + 0.012 * hold * Math.sin(t * 40), 0.36]}>
          <RBox at={[0, 0, 0]} size={[1.3, 1.1, 0.025]} r={0.012} mat={clay("#DDF2FB", { opacity: 0.16, rough: 0.04, coat: 1, env: 1.3 })} shadow={false} />
          {[-0.55, 0.55].map((y) => <RBox key={y} at={[0, y, 0]} size={[1.33, 0.035, 0.05]} r={0.012} mat={metal()} />)}
          {[-0.65, 0.65].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.035, 1.13, 0.05]} r={0.012} mat={metal()} />)}
          {Array.from({ length: 16 }, (_, i) => <Ball key={i} at={[(random(`gx${i}`) - 0.5) * 1.2, (random(`gy${i}`) - 0.5) * 1.0 - 0.06 * ((t * 0.4 + random(`gz${i}`)) % 1), 0.014]} r={[0.013, 0.018, 0.006]} mat={gloss(WATER, { opacity: 0.75 })} shadow={false} />)}
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe)} bg="#FFD43B" size={54}>գուցե</Tag>
      <Tag p={q} view={view} dy={6} on={pop(t, T.out + 0.1)} bg={WATER} ink="#fff" size={50}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the tank test
const MARBLE = ["#D7263D", "#F2A541", "#5B8DEF", "#7FB069", "#8A6FC2", "#FFD43B"];
const TankTest: React.FC<{ t: number; per?: number; look: ToyLook; z?: number }> = ({ t, per = 1.15, look, z = 0 }) => {
  const c = t / per, n = Math.floor(c), p = c - n;
  const HOLE: V3 = [-0.045, 1.13, 0.1], HOLE2: V3 = [0.05, 1.13, 0.1], TANK: V3 = [-0.34, 0.9, 0.1], BOX: V3 = [0.33, 1.07, 0.1];
  const e = (a: number, b: number) => ss(a, b, p);
  const over: V3 = [-0.33, 1.16, 0.12];
  const R = p < 0.22 ? mix(HOLE, over, e(0, 0.22)) : p < 0.42 ? mix(over, TANK, e(0.22, 0.42)) : p < 0.62 ? mix(TANK, over, e(0.42, 0.62)) : mix(over, HOLE, e(0.62, 0.9));
  const Lh = p < 0.45 ? mix(HOLE2, BOX, e(0.05, 0.4)) : mix(BOX, HOLE2, e(0.5, 0.88));
  const Z = z - 0.32;
  const rel = (q: V3): V3 => [q[0], q[1], q[2] + 0.32 - 0.02];
  const col = (i: number) => gloss(MARBLE[((i % 6) + 6) % 6]);
  return (
    <group position={[0, 0, z]}>
      <Table at={[0, 0, 0.12]} w={1.25} d={0.56} />
      {/* tank */}
      <mesh position={[-0.34, 0.86, 0.12]} material={clay("#4FB3F2", { opacity: 0.5, rough: 0.05, coat: 0.5 })}><boxGeometry args={[0.36, 0.23, 0.3]} /></mesh>
      <RBox at={[-0.34, 0.895, 0.12]} size={[0.4, 0.31, 0.34]} r={0.02} mat={clay("#EAF6FB", { opacity: 0.25, rough: 0.05, coat: 1, env: 1.2 })} shadow={false} />
      {Array.from({ length: 22 }, (_, i) => <Ball key={i} at={[-0.48 + 0.055 * (i % 6) + 0.012 * random(`mx${i}`), 0.768 + 0.03 * Math.floor(i / 15), 0.03 + 0.055 * (Math.floor(i / 6) % 4)]} r={0.025} mat={col(i)} shadow={false} />)}
      {/* a board with a hole */}
      <RBox at={[0, 0.9, 0.12]} size={[0.025, 0.33, 0.4]} r={0.008} mat={clay(INKY.wood)} /><RBox at={[0, 1.27, 0.12]} size={[0.025, 0.14, 0.4]} r={0.008} mat={clay(INKY.wood)} />
      {[-0.02, 0.26].map((q) => <RBox key={q} at={[0, 1.13, q - 0.02 + 0.02]} size={[0.025, 0.18, 0.12]} r={0.008} mat={clay(INKY.wood)} />)}
      {/* a box with a hole in its lid */}
      <RBox at={[0.34, 0.86, 0.12]} size={[0.32, 0.24, 0.3]} r={0.025} mat={clay("#F2C9A0", { rough: 0.7 })} />
      <mesh position={[0.34, 0.984, 0.12]} material={clay("#5A4632")}><cylinderGeometry args={[0.065, 0.065, 0.008, 28]} /></mesh>
      <Toy at={[0, 0, Z - z]} look={look} pose={{ lean: 0.1, arms: [{ to: rel(R), pole: [-1, -0.2, -0.2] }, { to: rel(Lh), pole: [1, -0.2, -0.2] }], head: { pitch: 0.2, yaw: p < 0.5 ? 0.1 : -0.15 }, face: { eyes: 1, look: [p < 0.5 ? 0.3 : -0.4, -0.9], smile: 0.4 } }} />
      {p > 0.42 && p < 0.95 ? <Ball at={add(R, [0.01, -0.035, 0.05])} r={0.03} mat={col(n)} /> : null}
      {p < 0.4 ? <Ball at={add(Lh, [0, -0.04, 0.045])} r={0.03} mat={col(n - 1)} /> : null}
    </group>
  );
};
const Watch: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0.0, 1.14, 0.38]} rotation={[-0.35, 0, 0]}><Clock at={[0, 0, 0]} r={0.085} min={(t * 14) % 60} /><Ball at={[0, 0.11, 0]} r={0.02} mat={metal()} /></group>
);
const ROWS20: Body[] = Array.from({ length: 20 }, (_, i) => ({ id: i, x: ((i % 10) - 4.5) * 0.43 + (i >= 10 ? 0.2 : 0), z: i >= 10 ? -1.75 : -1.2, y: i >= 10 ? 0.42 : 0.12, s: 0.92 + 0.12 * random(`rh${i}`) }));
const Lab: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [-0.05, 1.05, 0.1], h: 1.75, yaw: 0.45, pitch: 0.22 }, { at: T.n20 - 0.2, dur: 0.9, c: [0, 1.08, -0.3], h: 2.75, yaw: 0.2, pitch: 0.2 }, { at: T.n20 + 0.75, dur: 2, c: [0, 1.06, -0.1], h: 2.2, yaw: 0.02, pitch: 0.2 }]);
  return (
    <>
      <Studio view={view} at={[0, 0.9, -0.3]} area={2.4} floor={false}>
        <RBox at={[0, 1.9, -2.3]} size={[9, 4.4, 0.1]} r={0.02} mat={clay("#DFEAE4", { rough: 0.9 })} shadow={false} />
        <RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} r={0.02} mat={clay("#E9DDCB", { rough: 0.6 })} />
        <RBox at={[0, 0.2, -1.75]} size={[4.8, 0.42, 0.5]} r={0.03} mat={clay("#C9D8D0", { rough: 0.8 })} /><RBox at={[0, 0.06, -1.2]} size={[4.8, 0.12, 0.55]} r={0.03} mat={clay("#C9D8D0", { rough: 0.8 })} />
        <Folk people={ROWS20} hop={(i) => 0.02 * Math.abs(Math.sin(t * 3 + i))} />
        <TankTest t={t} look={{ top: "#F2A541", hair: "#2C2430", style: "bob", logo: false }} />
        <Toy at={[0.95, 0, 0.0]} yaw={-0.6} look={{ ...DOC, hair: "#4A3428", style: "short" }} pose={{ arms: [{ to: [-0.05, 1.06, 0.33], pole: [-1, -0.8, 0] }, { to: [0.06, 1.08, 0.34], pole: [1, -0.8, 0] }], head: { pitch: 0.18, yaw: -0.2 }, face: { eyes: 1, look: [-0.4, -0.6], smile: 0.3 } }} onTorso={<Coat />}><Watch t={t} /></Toy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n20)} size={54}>20 հոգի</Tag>
    </>
  );
};

// the time bars: smooth fingers 100, wrinkled 88 (Newcastle); level in Berlin (102 to 100)
const BAR = 1.72;
const Bars: Shot3 = ({ t, T }) => {
  const berlin = t > T.twist.start;
  const g = berlin ? 1 : ramp(t, T.and - 0.1, 1.5, (x) => x);
  const a = clamp01(g), full = berlin ? lerp(0.88, 1.02, ramp(t, T.lvl - 0.05, 0.9)) : 0.88;
  const b = Math.min(g, full);
  const gone = berlin ? 0 : ramp(t, T.p12 - 0.2, 0.4);
  const fall = berlin ? ramp(t, T.lvl, 0.8) : 0;
  const view = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.75, yaw: -0.22, pitch: 0.12 }, { at: T.and - 0.2, dur: 3.4, c: [0, 1.0, 0], h: 2.6, yaw: 0.08, pitch: 0.08 }, { at: T.lvl - 0.4, c: [0, 1.0, 0], h: 2.7, yaw: 0.2, pitch: 0.12 }, { at: T.lvl - 0.2, dur: 2.4, c: [0, 1.0, 0], h: 2.6, yaw: -0.08, pitch: 0.08 }]);
  const X = -0.66;
  const row = (y: number, len: number, col: string) => (
    <group>
      <RBox at={[X + BAR / 2, y - 0.235, -0.02]} size={[BAR + 0.12, 0.05, 0.5]} r={0.02} mat={clay("#E8DDD0", { rough: 0.6 })} />
      {len > 0.02 ? <group position={[X, y, 0]} scale={[len, 1, 1]}><RBox at={[BAR / 2, 0, 0]} size={[BAR, 0.4, 0.36]} r={0.05} mat={gloss(col)} /></group> : null}
    </group>
  );
  return (
    <>
      <Studio view={view} at={[0, 1, 0]} area={2.3} fog={[8, 15]}>
        {row(1.58, a, SMOOTH)}
        {row(0.56, b, FOLDED)}
        <BigHand at={[-1.05, 1.5, 0.05]} n={[0.15, 0, 1]} s={0.3} k={0} cuff={SMOOTH} />
        <BigHand at={[-1.05, 0.48, 0.05]} n={[0.15, 0, 1]} s={0.3} k={1} cuff={FOLDED} />
        {/* the missing 12% */}
        {gone > 0.02 ? <RBox at={[X + BAR * 0.94, 0.56, 0]} size={[BAR * 0.12, 0.4, 0.36]} r={0.05} mat={clay("#FFFFFF", { opacity: Math.round(0.55 * gone * 20) / 20 })} shadow={false} /> : null}
        {[[X + BAR * (berlin ? 1 : 0.88), gone + (berlin ? 1 : 0)], [X + BAR, gone]].map(([x, o], i) => o > 0.02 ? <RBox key={i} at={[x, 1.03, 0.2]} size={[0.014, 1.35 * o, 0.014]} r={0.005} mat={clay(BLOOD)} shadow={false} /> : null)}
      </Studio>
      <Tag x={540} y={236} on={berlin ? 1 : pop(t, T.and)} size={48}>{berlin ? "Բեռլին. ժամանակը" : "ծախսած ժամանակը"}</Tag>
      <Tag p={[X + BAR * 0.94, 0.9, 0.2]} view={view} dx={-20} dy={-22 + 260 * fall * fall} on={(berlin ? 1 : pop(t, T.p12)) * (1 - ramp(t, T.lvl + 0.55, 0.2))} bg="#FFD43B" size={52}>−12%</Tag>
      <Tag x={560} y={1050} on={pop(t, T.nohelp - 0.1)} bg={BLOOD} ink="#fff" size={52}>չօգնեցին</Tag>
    </>
  );
};

const BLOCKS40: Body[] = Array.from({ length: 40 }, (_, i) => { const s = i < 20 ? -1 : 1, j = i % 20; return { id: 100 + i, x: s * (0.98 + (j % 4) * 0.42), z: 0.35 - Math.floor(j / 4) * 0.45, s: 0.9 + 0.14 * random(`bh${i}`), yaw: -s * 0.3 }; });
const Berlin: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0, 1.6, -0.6], h: 3.7, yaw: 0.3, pitch: 0.12 }, { at: T.twist.start - 0.1, dur: 2.6, c: [0, 1.6, -0.6], h: 3.8, yaw: 0.06, pitch: 0.14 }, { at: T.n40 - 0.5, dur: 1.6, c: [0, 1.62, -0.6], h: 4.1, yaw: -0.08, pitch: 0.18 }]);
  const st = clay("#E8CFA2", { rough: 0.8 });
  return (
    <>
      <Studio view={view} at={[0, 1.0, -0.6]} area={3.2} fog={[9, 18]}>
        <RBox at={[0, -0.03, -0.6]} size={[6.4, 0.06, 5.2]} r={0.02} mat={clay("#EFE3D0", { rough: 0.8 })} />
        {/* the Brandenburg Gate */}
        <group position={[0, 0, -2.5]}>
          {[-1.75, -1.05, -0.42, 0.42, 1.05, 1.75].map((x) => <React.Fragment key={x}><mesh position={[x, 0.95, 0]} material={st} castShadow receiveShadow><cylinderGeometry args={[0.115, 0.135, 1.9, 24]} /></mesh><RBox at={[x, 0.05, 0]} size={[0.36, 0.1, 0.42]} r={0.02} mat={st} /><RBox at={[x, 1.88, 0]} size={[0.32, 0.08, 0.38]} r={0.02} mat={st} /></React.Fragment>)}
          <RBox at={[0, 2.06, 0]} size={[4.2, 0.28, 0.62]} r={0.025} mat={st} /><RBox at={[0, 2.24, 0]} size={[4.36, 0.08, 0.72]} r={0.02} mat={st} /><RBox at={[0, 2.42, 0]} size={[2.3, 0.3, 0.5]} r={0.025} mat={st} />
          {/* the four horses and the chariot */}
          {[-0.36, -0.12, 0.12, 0.36].map((x) => <group key={x} position={[x, 2.58, 0.16]}><Seg a={[0, 0.18, -0.12]} b={[0, 0.2, 0.08]} r={0.055} mat={clay("#6FA695", { rough: 0.5 })} /><Seg a={[0, 0.22, 0.08]} b={[0, 0.36, 0.14]} r={0.035} mat={clay("#6FA695")} /><Ball at={[0, 0.38, 0.18]} r={[0.035, 0.04, 0.06]} mat={clay("#6FA695")} />{[-0.1, 0.07].map((z) => <Seg key={z} a={[0, 0.15, z]} b={[0, 0, z + 0.01]} r={0.018} mat={clay("#6FA695")} />)}</group>)}
          <Seg a={[0, 2.58, -0.1]} b={[0, 3.0, -0.1]} r={0.06} mat={clay("#6FA695", { rough: 0.5 })} /><Ball at={[0, 3.12, -0.1]} r={0.06} mat={clay("#6FA695")} />
          {[-1, 1].map((s) => <Ball key={s} at={[s * 0.16, 2.98, -0.16]} r={[0.17, 0.09, 0.03]} rot={[0, 0, s * 0.7]} mat={clay("#6FA695")} />)}
        </group>
        <Folk people={BLOCKS40.map((p, i) => ({ ...p, s: (p.s ?? 1) * Math.max(0.01, pop(t, T.n40 - 0.75 + 0.022 * (i % 20), 9, 0.6)) }))} />
        <TankTest t={t} look={{ top: "#5B8DEF", hair: "#B98A4E", style: "short", logo: false }} z={0.25} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.berlin) * (1 - ramp(t, T.n40 - 0.2, 0.2))} size={54}>Բեռլին</Tag>
      <Tag x={540} y={236} on={pop(t, T.n40)} size={54}>40 հոգի</Tag>
    </>
  );
};

// a hall of the Science Museum in London: 516 visitors, many of them children
const HALL: Body[] = Array.from({ length: 516 }, (_, i) => { const row = Math.floor(i / 24), c = i % 24; return { id: 300 + i, x: (c - 11.5) * 0.5 + 0.16 * (random(`hx${i}`) - 0.5) + (row % 2 ? 0.2 : 0), z: -1.5 - row * 0.52 + 0.14 * (random(`hz${i}`) - 0.5), s: random(`hs${i}`) < 0.5 ? 0.58 + 0.2 * random(`ht${i}`) : 0.88 + 0.14 * random(`ht${i}`), yaw: 0.9 * (random(`hw${i}`) - 0.5) }; });
const arch = () => once("arch", () => { const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(-1, 2.6); s.absarc(0, 2.6, 1, Math.PI, 0, true); s.lineTo(1, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }); });
const London: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.0, 1.12, 0.3], h: 1.8, yaw: 0.35, pitch: 0.16 }, { at: T.then - 0.1, dur: 1.2, c: [0, 1.12, 0.2], h: 1.7, yaw: 0.16, pitch: 0.18 }, { at: T.n500 - 0.35, dur: 1.7, c: [0, 2.75, -4], h: 8.7, yaw: 0.0, pitch: 0.33 }]);
  const pull = 0.5 + 0.5 * Math.sin(t * 3.2);
  const brick = clay("#D7A07C", { rough: 0.9 });
  return (
    <>
      <Studio view={view} at={[0, 0.8, -3]} area={7.5} floor={false} fog={[16, 34]} bg="#FFF7EE">
        <RBox at={[0, -0.05, -0.5]} size={[24, 0.1, 29]} r={0.02} mat={clay("#EBDCC8", { rough: 0.5, coat: 0.2 })} />
        <RBox at={[0, 3.6, -13.2]} size={[24, 7.4, 0.3]} r={0.02} mat={clay("#EAD9C2", { rough: 0.9 })} shadow={false} />
        {[-6, 0, 6].map((x) => <React.Fragment key={x}><mesh geometry={arch()} position={[x, 1.6, -13.05]} scale={[1.75, 1.35, 1]} material={clay("#FFFFFF", { rough: 0.7 })} /><mesh geometry={arch()} position={[x, 1.75, -12.98]} scale={[1.55, 1.28, 1]} material={clay("#BFE3F5", { rough: 0.3, emissive: "#BFE3F5", glow: 0.3 })} /></React.Fragment>)}
        {/* the clock tower behind the middle window */}
        <group position={[0, 1.8, -12.8]}>
          <RBox at={[0, 1.4, 0]} size={[0.8, 2.8, 0.14]} r={0.03} mat={brick} /><RBox at={[0, 3.1, 0.02]} size={[1.0, 0.95, 0.18]} r={0.03} mat={brick} />
          <mesh position={[0, 3.1, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.36, 0.36, 0.05, 36]} /></mesh>
          <Seg a={[0, 3.1, 0.19]} b={[0, 3.36, 0.19]} r={0.025} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 3.1, 0.19]} b={[0.16, 3.02, 0.19]} r={0.03} mat={clay(INKY.dark)} shadow={false} />
          <mesh position={[0, 3.95, 0.02]} rotation={[0, Math.PI / 4, 0]} material={clay("#5E7D74")}><coneGeometry args={[0.6, 0.85, 4]} /></mesh>
        </group>
        {/* a rocket, as in the museum's space hall */}
        <group position={[4.3, 0, -8.5]}>
          <Lathe at={[0, 0, 0]} name="rocket" pts={[[0, 0.3], [0.5, 0.32], [0.58, 0.8], [0.62, 2.4], [0.53, 3.6], [0.5, 3.74], [0, 3.76]]} mat={gloss("#FFFFFF")} />
          <Lathe at={[0, 0, 0]} name="rnose" pts={[[0, 3.7], [0.4, 3.7], [0.51, 3.74], [0.42, 4.1], [0.22, 4.6], [0, 4.95]]} mat={gloss(BLOOD)} />
          <mesh position={[0, 2.7, 0.56]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#3FA9F5")}><cylinderGeometry args={[0.22, 0.22, 0.12, 30]} /></mesh>
          {[0, 1, 2].map((i) => <RBox key={i} at={[0.72 * Math.sin(i * 2.09), 0.6, 0.72 * Math.cos(i * 2.09)]} size={[0.08, 1.2, 0.6]} r={0.03} rot={[0, i * 2.09, 0]} mat={gloss(BLOOD)} />)}
        </group>
        <Folk people={HALL} hop={(i) => 0.03 * Math.abs(Math.sin(t * 2.6 + i * 1.7))} />
        {/* the desk: squeeze one gauge, pull the other, follow the line on the screen */}
        <Table at={[0, 0, 0.35]} w={1.7} color="#FFFFFF" />
        <Toy at={[-0.2, 0, -0.15]} scale={0.82} look={{ top: "#F2C230", hair: "#8A5A35", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.1, 1.12 + 0.05 * pull, 0.4], pole: [-1, -0.5, 0] }, { swing: 0.1, bend: 0.5 }], head: { yaw: 0.35, pitch: 0.1 }, face: { eyes: 1, look: [0.6, -0.3], smile: 0.6, open: 0.2 } }} />
        <Toy at={[0.72, 0, -0.2]} yaw={-0.5} look={{ top: "#58B7A8", hair: "#4A3428", style: "short", logo: false }} pose={{ arms: [{ to: [-0.12, 1.02, 0.36], pole: [-1, -0.6, 0] }, { swing: 0.05, bend: 0.4 }], head: { pitch: 0.1, yaw: -0.2 }, face: { eyes: 1, smile: 0.8, look: [-0.5, -0.3] } }} />
        <group position={[-0.29, 0.74, 0.22]}>
          <RBox at={[0, 0.02, 0]} size={[0.24, 0.04, 0.2]} r={0.012} mat={metal()} /><Seg a={[0, 0.04, 0]} b={[0, 0.2 + 0.03 * pull, 0]} r={0.012} mat={metal()} /><RBox at={[0, 0.23 + 0.04 * pull, 0]} size={[0.09, 0.09, 0.05]} r={0.015} mat={gloss(FORCE)} />
        </group>
        <group position={[0.24, 0.74, 0.3]} rotation={[0, 0.25, 0]}>
          <RBox at={[0, 0.012, 0.1]} size={[0.42, 0.024, 0.28]} r={0.008} mat={metal("#9AA3B2")} />
          <group position={[0, 0.02, -0.04]} rotation={[-0.25, 0, 0]}><RBox at={[0, 0.15, 0]} size={[0.42, 0.28, 0.018]} r={0.008} mat={metal("#9AA3B2")} /></group>
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.london) * (1 - ramp(t, T.n500 - 0.2, 0.2))} size={54}>Լոնդոն</Tag>
      <Tag x={540} y={188} on={pop(t, T.n500)} size={54}>500-ից ավելի մարդ</Tag>
    </>
  );
};

// wet, wrinkled, dry: three pinches on the same gauge and the force each takes (3.7, 3.1, 2.7 N, read off Figure 2 of Davis 2021)
const PINCH = [{ n: 3.7, c: WATER, k: 0, wet: true, name: "թաց" }, { n: 3.1, c: FOLDED, k: 1, wet: true, name: "կնճռոտ" }, { n: 2.7, c: "#C9A27A", k: 0, wet: false, name: "չոր" }];
const NEWTON = 0.44;
const Grip: Shot3 = ({ t, T }) => {
  const up = ramp(t, T.lessF - 0.5, 1.0);
  const view = shotAt(t, [{ at: 0, c: [-0.2, 1.04, 0.2], h: 1.15, yaw: 0.2, pitch: 0.5 }, { at: T.w3 - 0.1, dur: 0.9, c: [-0.2, 1.06, 0.2], h: 0.86, yaw: 0.02, pitch: 0.46 }, { at: T.lessF - 0.4, dur: 0.9, c: [0, 0.98, 0], h: 3.1, yaw: 0.1, pitch: 0.09 }, { at: T.lessF + 0.5, dur: 3, c: [0, 0.98, 0], h: 2.95, yaw: -0.08, pitch: 0.07 }]);
  const S = 0.56, d: V3 = [0.05, 1, 0], n: V3 = [-0.8, 0, 0.6];
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.4} fog={[8, 15]}>
        {PINCH.map((p, i) => {
          const x = (i - 1) * 1.02, Hh = p.n * NEWTON * up;
          const on = pop(t, T.w3 - 0.35 + [0.35, 0, 0.7][i], 9, 0.65);
          const at: V3 = [-0.08, 0.9, 0.2], g = handP(at, d, n, S, PINCH_AT);
          const f = 0.055 * p.n * up * (1 + 0.05 * Math.sin(t * 9 + i));
          return (
            <group key={i} position={[x, 0, 0]} scale={Math.max(0.01, on)}>
              {/* the meter, once the voice comes to the force */}
              <group position={[0, -2.2 * (1 - ramp(t, T.lessF - 0.55, 0.6)), 0]} visible={t > T.lessF - 0.55}>
              <RBox at={[0.27, 0.03, -0.35]} size={[0.44, 0.06, 0.4]} r={0.02} mat={clay("#E8DDD0", { rough: 0.6 })} />
              <mesh position={[0.27, 0.06 + 0.88, -0.35]} material={clay("#EAF3F8", { opacity: 0.3, rough: 0.05, coat: 1 })}><cylinderGeometry args={[0.15, 0.15, 1.76, 36]} /></mesh>
              {Hh > 0.02 ? <mesh position={[0.27, 0.06 + Hh / 2, -0.35]} scale={[1, Hh, 1]} material={gloss(FORCE)} castShadow><cylinderGeometry args={[0.128, 0.128, 1, 36]} /></mesh> : null}
              </group>
              {/* thumb and index squeeze the gauge */}
              <BigHand at={at} d={d} n={n} s={S} pose="pinch" k={p.k} cuff={p.c}>
                {p.wet && t > T.lessF - 0.4 ? [0, 1, 2, 3, 4, 5].map((q) => { const w = tipP(q % 2, 0.3 + 0.12 * q, 0.55, "pinch"); return <Ball key={q} at={[w[0] + (q % 2 ? 0.1 : 0.115), w[1] - 0.05 * ((t * 0.5 + q * 0.3) % 1), w[2]]} r={[0.014, 0.036, 0.024]} mat={gloss(WATER, { opacity: 0.85 })} shadow={false} />; }) : null}
              </BigHand>
              <RBox at={g} size={[0.1, 0.16, 0.1]} r={0.03} mat={metal()} /><RBox at={g} size={[0.11, 0.05, 0.11]} r={0.018} mat={gloss(FORCE)} />
              <Arrow3 a={[g[0], g[1] + 0.24 + f, g[2]]} d={[0, -f, 0]} color={FORCE} r={0.026} />
              <Arrow3 a={[g[0], g[1] - 0.24 - f, g[2]]} d={[0, f, 0]} color={FORCE} r={0.026} />
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.w3 + 0.2)} bg={FORCE} ink="#fff" size={50}>սեղմելու ուժը</Tag>
      {PINCH.map((p, i) => { const hot = i === 0 ? during(t, T.justWet - 0.1, T.race.start, 0.2) : i === 1 ? during(t, T.w3 - 0.1, T.lessF + 1.0, 0.2) : 0; return <Tag key={i} {...(t < T.lessF + 0.1 ? { x: 540, y: 1040 } : { p: [(i - 1) * 1.02, 0, 0.2] as V3, view, dy: 40 })} on={pop(t, i === 1 ? T.w3 - 0.15 : T.lessF + 0.3 + 0.12 * i) * (1 + 0.12 * hot)} bg={p.c} ink="#fff" size={44}>{p.name}</Tag>; })}
    </>
  );
};

const Race: Shot3 = ({ t, T }) => {
  const u1 = ramp(t, T.one - 0.1, 0.5), u2 = ramp(t, T.m37 - 0.35, 0.5);
  const min = t < T.one - 0.1 ? 0.4 * ramp(t, T.race.start, 3) : t < T.other - 0.1 ? 2 * ramp(t, T.one - 0.2, 0.6) : lerp(2, 37, ramp(t, T.other - 0.1, Math.max(0.6, T.m37 - T.other), (x) => x));
  const end = ramp(t, T.both - 0.2, 0.5);
  const view = shotAt(t, [
    { at: 0, c: [0, 1.32, -0.1], h: 2.45, yaw: 0.3, pitch: 0.12 }, { at: T.race.start, dur: 3.6, c: [0, 1.32, -0.1], h: 2.15, yaw: -0.05, pitch: 0.12 },
    { at: T.one - 0.2, dur: 0.9, c: [-0.2, 1.34, -0.1], h: 1.85, yaw: 0.06, pitch: 0.06 }, { at: T.other - 0.1, dur: 0.9, c: [0.18, 1.34, -0.1], h: 1.85, yaw: -0.08, pitch: 0.06 }, { at: T.both - 0.2, dur: 1.0, c: [0, 1.36, -0.1], h: 2.1, yaw: 0.06, pitch: 0.08 },
  ]);
  const who = during(t, T.who - 0.2, T.one - 0.2);
  const HSm = 0.27;
  const sit = (i: 0 | 1, up: number, o: ToyPose): { pose: ToyPose; at: V3; d: V3 } => {
    const s = i ? 1 : -1; // the outer arm goes into the bowl and comes up with the big hand
    const low: V3 = [s * 0.14, 0.99, 0.43], high: V3 = [s * 0.33, 1.36, 0.26];
    const arm: Arm = { to: mix(low, high, up), pole: [s, -0.6 - 0.2 * up, 0] };
    const other: Arm = { to: [-s * 0.14, 0.81, 0.4], pole: [-s, -0.4, 0] };
    const pose: ToyPose = { hip: -0.26, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: i ? [other, arm] : [arm, other], ...o };
    const d: V3 = [s * 0.14, 1, 0.05];
    return { pose, at: onArm(pose, i, HSm, d), d };
  };
  const A = sit(0, u1, { head: { yaw: 0.45 * who + 0.3 * u1 * (1 - end), roll: -0.06 * u1, pitch: 0.14 * (1 - u1) * (1 - who) }, face: u1 > 0.4 ? { eyes: t > T.other ? 1 : 0.12, smile: 1, blush: 0.9, look: [0.4, 0] } : { eyes: 1, look: [0.4 * who, -0.7 * (1 - who)], smile: 0.8 } });
  const B = sit(1, u2, { head: { yaw: -0.45 * who - 0.4 * during(t, T.one + 0.2, T.other) , pitch: 0.14 * (1 - u2) * (1 - who), roll: 0.08 * during(t, T.other, T.m37) }, face: u2 > 0.4 ? { eyes: t > T.both + 0.3 ? 0.12 : 1, smile: 1, blush: 0.9 } : t > T.one ? { eyes: 1, brow: 0.5, smile: -0.2, look: [t > T.other ? 0 : -0.8, t > T.other ? -0.8 : 0.4] } : { eyes: 1, look: [-0.4 * who, -0.7 * (1 - who)], smile: 0.8 } });
  const X = 0.42, Z = -0.42;
  return (
    <>
      <Studio view={view} at={[0, 1.0, -0.2]} area={2.2} floor={false}>
        <RBox at={[0, 1.9, -1.3]} size={[8, 4.4, 0.1]} r={0.02} mat={clay("#FBE7C8", { rough: 0.9 })} shadow={false} />
        <RBox at={[0, -0.05, 6]} size={[8, 0.1, 16]} r={0.02} mat={clay("#E3C39A", { rough: 0.7 })} />
        {/* a kitchen: shelf with cups, a window */}
        <RBox at={[1.25, 1.75, -1.12]} size={[0.8, 0.05, 0.26]} r={0.02} mat={clay("#B98457", { rough: 0.7 })} />
        {[0.98, 1.22, 1.46].map((x, i) => <Lathe key={x} at={[x, 1.775, -1.12]} name="cup" pts={[[0, 0], [0.06, 0.003], [0.07, 0.03], [0.075, 0.15], [0.068, 0.15], [0.062, 0.03], [0, 0.02]]} mat={gloss(["#E4738F", "#58B7A8", "#F2C230"][i])} />)}
        <RBox at={[-1.3, 1.75, -1.24]} size={[0.8, 1.0, 0.06]} r={0.03} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[-1.3, 1.75, -1.2]} size={[0.68, 0.88, 0.04]} r={0.02} mat={clay("#BFE3F5", { rough: 0.2, emissive: "#BFE3F5", glow: 0.3 })} />
        <RBox at={[-1.3, 1.75, -1.17]} size={[0.035, 0.88, 0.03]} r={0.01} mat={clay("#FFFFFF")} /><RBox at={[-1.3, 1.75, -1.17]} size={[0.68, 0.035, 0.03]} r={0.01} mat={clay("#FFFFFF")} />
        <Clock at={[0, 2.02, -1.15]} r={0.27} min={min} sector />
        <Table at={[0, 0, 0.05]} w={1.9} color="#D9A574" />
        {[A, B].map((p, i) => {
          const s = i ? 1 : -1, up = i ? u2 : u1;
          return (
            <React.Fragment key={i}>
              <Bowl at={[s * (X + 0.14), 0.74, 0.04]} s={1.05} color={i ? "#F7D9C4" : "#BFE3EA"} />
              <Toy at={[s * X, 0, Z]} look={i ? { top: INKY.teal, hair: "#4A3428" } : { top: "#8A6FC2", hair: "#D9B26A", style: "bob", logo: false }} pose={p.pose}>
                {up > 0.12 ? <BigHand at={p.at} d={p.d} n={[-s * 0.1 + 0.12 * Math.sin(t * 5) * up, 0, 1]} s={HSm * Math.min(1, up * 1.6)} k={1} left={i === 1} /> : null}
                {up > 0.05 && up < 0.98 ? Array.from({ length: 7 }, (_, q) => <Ball key={q} at={[p.at[0] + 0.14 * (random(`rw${q}`) - 0.5), p.at[1] - 0.2 - 0.35 * up * random(`rv${q}`), p.at[2] + 0.06]} r={0.014} mat={gloss(WATER)} shadow={false} />) : null}
              </Toy>
              <Tick at={[s * (X - 0.14), 1.72, Z + 0.1]} s={0.8 * pop(t, T.both + 0.15 + 0.25 * i)} />
            </React.Fragment>
          );
        })}
      </Studio>
      <Tag p={[-X, 0.74, 0.42]} view={view} dy={22} on={pop(t, T.m2 - 0.05)} bg="#FFD43B" size={50}>2 րոպե</Tag>
      <Tag p={[X, 0.74, 0.42]} view={view} dy={22} on={pop(t, T.m37 - 0.05)} bg="#FFD43B" size={50}>37 րոպե</Tag>
      <Tag x={540} y={250} on={pop(t, T.who) * (1 - ramp(t, T.one - 0.3, 0.2))} bg="#FFD43B" size={62}>?</Tag>
    </>
  );
};

// two scientists in front of a hand as tall as they are; the question mark sits on the water in its folds
const Argue: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.08, 1.3, 0], h: 2.95, yaw: 0.25, pitch: 0.1 }, { at: T.butW - 0.1, dur: 3, c: [0.06, 1.34, 0], h: 2.7, yaw: -0.06, pitch: 0.06 }]);
  const S = 0.92, at: V3 = [-0.02, 1.16, -0.35], d: V3 = [-0.02, 1, 0.03], n: V3 = [0, 0, 1];
  const q = Math.sin(t * 6.5);
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.4} fog={[8, 15]}>
        <mesh position={[0, 0.09, -0.35]} material={clay("#E8DDD0", { rough: 0.6 })} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.56, 0.18, 60]} /></mesh>
        <BigHand at={at} d={d} n={n} s={S} k={1}><HandWater t={t} fingers={[0, 1, 2, 3, 4]} r={0.018} /></BigHand>
        <Toy at={[-0.92, 0, 0.12]} yaw={0.7} look={{ ...DOC, hair: "#8D8D95" }} pose={{ arms: [{ swing: 0.1, bend: 0.5 }, { to: [0.16, 1.36 + 0.05 * q, 0.42], pole: [1, -0.6, 0] }], lean: 0.06, head: { yaw: 0.25, pitch: 0.03 * q }, face: { open: 0.2 + 0.4 * Math.abs(q), brow: 0.5, eyes: 1, look: [0.5, 0] } }} onTorso={<Coat />} />
        <Toy at={[1.08, 0, 0.12]} yaw={-0.7} look={{ ...DOC, hair: "#6B3A2E", style: "bun", skin: "#C98F66" }} pose={{ arms: [{ to: [-0.26, 1.1 - 0.05 * q, 0.34], pole: [-1, -0.6, 0] }, { to: [0.28, 1.12 + 0.05 * q, 0.32], pole: [1, -0.6, 0] }], head: { yaw: -0.25 + 0.22 * Math.sin(t * 5), roll: -0.05 }, face: { open: 0.2 + 0.35 * Math.abs(Math.cos(t * 6.5)), brow: 0.4, worry: 0.6, eyes: 1, look: [-0.5, 0] } }} onTorso={<Coat />} />
      </Studio>
      <Tag p={handP(at, d, n, S, tipP(2, 0.5, 1.05))} view={view} on={pop(t, T.butW + 0.35) * (1 + 0.12 * during(t, T.argue, T.argue + 0.5, 0.15))} bg={WATER} ink="#fff" size={52}>?</Tag>
    </>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture], with a short cream dip between them
  const plan: [number, Shot3][] = [
    [-1, Bath], [T.mother.start - 0.05, Office], [T.bathe - 0.08, Boy], [T.nerve.start - 0.05, Clinic], [T.n24 - 0.2, Hands24], [T.only - 0.12, OnlyWater], [T.vess.start - 0.05, Bath], [T.vNerve + 0.02, Inside], [T.like - 0.1, Raisin],
    [T.tread.start - 0.05, Bath], [T.maybe - 0.12, Tread], [T.n20 - 0.2, Lab], [T.and - 0.12, Bars], [T.twist.start - 0.05, Berlin], [T.lvl - 0.3, Bars], [T.then - 0.12, London], [T.w3 - 0.15, Grip], [T.race.start - 0.05, Race], [T.close.start - 0.05, Bath], [T.butW - 0.1, Argue], [end + 0.25, Bath],
  ];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const HOOK = "Մատներիդ կնճիռները|մարմինդ է ստեղծում";
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.seems ? <Title text={HOOK} on={1 - ramp(t, T.seems - 0.45, 0.3)} size={66} /> : null}
      {t > T.butW ? <Title text="Ինչպես՝ գիտենք,|ինչի համար՝ վիճում են" on={ramp(t, T.butW + 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={66} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.wr, name: "pop" }, { t: T.swell - 0.1, name: "pluck1" }, { t: T.make, name: "chime" }, { t: T.not, name: "pop" }, { t: T.op + 0.85, name: "ding" }, { t: T.n24 - 0.2, name: "whoosh" }, { t: T.vNerve - 0.3, name: "whoosh" }, { t: T.narrow + 0.2, name: "pluck2" },
    { t: T.quarter, name: "tick" }, { t: T.out - 0.1, name: "pop" }, { t: T.p12, name: "ding" }, { t: T.nohelp, name: "thud" }, { t: T.lessF + 0.3, name: "pluck3" }, { t: T.m2, name: "pluck1" }, { t: T.m37, name: "pluck2" }, { t: T.know, name: "chime" },
  ];
};
export const WRINKLED: StudioDef = { id: "WrinkledFingers", short: "wrinkled_fingers", page: ["#EAF6FA", "#AFD5E3"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
