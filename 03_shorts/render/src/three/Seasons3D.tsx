// seasons_tilt: the seasons come from the tilt, not from the distance (03_shorts/seasons_tilt: script, FACTS.md). 3D studio (DECISIONS #77, #81).
// Second direction, 24 Dec 2026: one hero, his dog and a Sun with a face lead through it; space things happen in space or on the Moon, Yerevan things in Yerevan.
//   hook      two small planets, July and January, a hero on each, the Sun between them: when are we nearest?
//   answer    early January (a calendar page over his head), when Yerevan has winter; the wrong idea in a cloud, crossed out
//   distance  the Earth draws its orbit seen from above, nearly a circle; tapes of 147 and 152 million km; the two as rods on the Moon, 3%
//   australia a near Sun and the whole globe in summer? no: snow in Yerevan, a kangaroo on the beach in Australia
//   tilt      a school globe pulled over by 23.44 degrees; eight Earths round the Sun, all leaning the same way; June and December, the hero at noon in Yerevan
//   yerevan   the world turns until his ground is level: the Sun stands at 73 degrees; in December at 26
//   spread    the same bundle of 14 x 7 drops of light on 1.04 m or on 2.25 m of ground; a one-metre stick and its real shadow
//   daylight  one day in June and one in December over a street, sunrise to sunset, with two rods of 24 hours
//   doubt     sunlight in glass tubes, true to scale: +7% by distance (Moon), x2.2 by the tilt (a street half June, half December)
//   takeaway  measure your shadow; the winter Sun is not far, it is low
// Colours: yellow = the Sun and its light, pink = June (July), blue = December (January). Computed, not drawn: the tilt, the orbit seen from above (e = 0.0167), noon on
// the globe (the hero stands on Yerevan's real place), the Sun's height (90 - 40.18 +- 23.44), the beam's footprint and where each drop lands, every shadow (the light
// really comes from that height), the Sun's path and the hours of the day, the rods and tubes. Sizes of Sun, Earth and people in space are a scheme.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { random } from "remotion";
import { Globe, TILT, globeWorld, onGlobe } from "./parts/globe";
import { Soft } from "./parts/air";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Copies } from "./parts/folk";
import { Page, canvasMat, withFont } from "./parts/paint";
import { crown, trunk } from "./parts/rail";
import { Ararat, Flakes, Hat, SNOW, Scarf, Sky, Street, TREES, branch, capMat, capsGeo, glassGeo, housesGeo } from "./parts/winter";
import { BX, Built, CY, SP, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import RAW from "../data/seasons_tilt.json";

const JUNE = "#EC5A92", DEC = "#2F8FD6", LIGHT = "#FFC21A", SKIN = "#F7CBA6";
const RAD = Math.PI / 180, LAT = 40.18, EJ = (90 - LAT + 23.44) * RAD, ED = (90 - LAT - 23.44) * RAD;
const YER: [number, number] = [40.18, 44.5], AUS: [number, number] = [-25, 134];
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.5) => Math.sin(Math.PI * clamp01((t - a) / d));
const r10 = (x: number) => Math.round(x * 10) / 10;

const times = (S: Timeline) => ({
  july: S.at("hook", "հուլիսի՞ն"), jan: S.at("hook", "հունվարին"),
  answer: S.beat("answer"), when: S.at("answer", "Հենց"), winter: S.at("answer", "ձմեռ"), so: S.at("answer", "Ուրեմն"), not: S.at("answer", "լինելուց"),
  distance: S.beat("distance"), circle: S.at("distance", "շրջան"), n147: S.at("distance", "147"), n152: S.at("distance", "152"), diff: S.at("distance", "Տարբերությունն"), three: S.at("distance", "3"),
  aus: S.beat("australia"), far: S.at("australia", "հեռավորությունը"), all: S.at("australia", "ամբողջ"), summer: S.at("australia", "ամառ", 0), but: S.at("australia", "Մինչդեռ"), yw: S.at("australia", "Երևանում"), aw: S.at("australia", "Ավստրալիայում"), ausEnd: S.beat("australia").end,
  tilt: S.beat("tilt"), cause: S.at("tilt", "թեքությունն"), axis: S.at("tilt", "առանցքը"), n23: S.at("tilt", "23"), year: S.at("tilt", "ամբողջ"), same: S.at("tilt", "նույն"), june: S.at("tilt", "հունիսին"), north: S.at("tilt", "հյուսիսային"), dec: S.at("tilt", "դեկտեմբերին"), south: S.at("tilt", "հարավայինը"),
  yer: S.beat("yerevan"), yj: S.at("yerevan", "Հունիսի"), n73: S.at("yerevan", "73"), yd: S.at("yerevan", "դեկտեմբերին"), n26: S.at("yerevan", "26"),
  spread: S.beat("spread"), beam: S.at("spread", "ճառագայթների"), wide: S.at("spread", "փռվում"), twice: S.at("spread", "երկու"), each: S.at("spread", "ամեն"), less: S.at("spread", "կեսից"), shadow: S.at("spread", "Ստվերն"), stick: S.at("spread", "մետրանոց"), s30: S.at("spread", "30"), sdec: S.at("spread", "դեկտեմբերին"), s2: S.at("spread", "2"),
  day: S.beat("daylight"), dj: S.at("daylight", "Հունիսին"), h15: S.at("daylight", "15"), dd: S.at("daylight", "դեկտեմբերին"), h9: S.at("daylight", "9"), weak: S.at("daylight", "Ավելի"), fewer: S.at("daylight", "այն"),
  doubt: S.beat("doubt"), nothing: S.at("doubt", "չի՞"), changes: S.at("doubt", "Փոխում"), little: S.at("doubt", "քիչ"), dj1: S.at("doubt", "Հունվարին"), p7: S.at("doubt", "7"), but2: S.at("doubt", "Իսկ"), tiltW: S.at("doubt", "թեքության"), x2: S.at("doubt", "երկու"),
  take: S.beat("takeaway"), measure: S.at("takeaway", "չափիր"), juneT: S.at("takeaway", "հունիսին"), farW: S.at("takeaway", "Ձմռանն"), notFar: S.at("takeaway", "հեռու"), low: S.at("takeaway", "ցածր"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ light one can see: the Sun with a face, its glow, the air round the Earth
const angles = (v: View) => { const d = [0, 1, 2].map((i) => v.pos[i] - v.look[i]), n = Math.hypot(...d); return { yaw: Math.atan2(d[0], d[2]), pitch: Math.asin(d[1] / n) }; };
const raw = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); // shaders below write what the screen shows
const sunMat = () => once("se-sun", () => new THREE.ShaderMaterial({
  uniforms: { a: { value: raw("#FF8E16") }, b: { value: raw("#FFBE22") }, c: { value: raw("#FFE263") } },
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vN = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); vV = -m.xyz; gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float d = max(dot(normalize(vN), normalize(vV)), 0.0); vec3 q = mix(a, b, smoothstep(0.0, 0.5, d)); gl_FragColor = vec4(mix(q, c, smoothstep(0.45, 1.0, d)), 1.0); }",
}));
const board = "varying vec2 vU; void main(){ vU = position.xy; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); m.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * m; }";
const haloMat = (c: string, k: number) => once(`se-halo${c}${k}`, () => new THREE.ShaderMaterial({ uniforms: { c: { value: raw(c) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: board,
  fragmentShader: `uniform vec3 c; varying vec2 vU; void main(){ float d = length(vU); if (d > 1.0) discard; float g = pow(1.0 - d, 3.0) * 0.5 + exp(-d * 8.0) * 0.55; gl_FragColor = vec4(c, g * ${k.toFixed(2)}); }` }));
const Halo: React.FC<{ at?: V3; r: number; c?: string; k?: number }> = ({ at = [0, 0, 0], r, c = "#FFB347", k = 1 }) => k <= 0.02 ? null : <mesh position={at} scale={r} material={haloMat(c, r10(k))} renderOrder={3} frustumCulled={false}><planeGeometry args={[2, 2]} /></mesh>;
const raysGeo = () => build("se-rays", () => Array.from({ length: 14 }, (_, i): Part => { const a = (i / 14) * Math.PI * 2, s = i % 2 ? 0.72 : 1; return { g: once("se-ray", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.088, 0.03], [0.08, 0.13], [0.036, 0.33], [0, 0.4]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(18), 14)), c: i % 2 ? "#FFC83A" : "#FFAE1C", at: [Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0], rot: [0, 0, a - Math.PI / 2], s: [s, s, s * 0.7] }; }));
const smileGeo = (k: number) => once(`se-smile${k}`, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.23, 0.05 * k, -0.03), new THREE.Vector3(0, -0.2 * k, 0.05), new THREE.Vector3(0.23, 0.05 * k, -0.03)), 20, 0.034, 10, false));
type SunP = { at?: V3; r: number; t: number; view: View; look?: [number, number]; smile?: number; open?: number; brow?: number; wink?: number; face?: boolean; glow?: number; space?: boolean };
const SunC: React.FC<SunP> = ({ at = [0, 0, 0], r, t, view, look = [0, 0], smile = 0.8, open = 0, brow = 0, wink = 0, face = true, glow = 1, space }) => {
  const a = angles(view), blink = (((t + 1.1) % 3.7) + 3.7) % 3.7 < 0.12 ? 0.12 : 1, white = clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 }), ink = clay("#2B2530", { rough: 0.3 }), line = clay("#A34E10", { emissive: "#A34E10", glow: 0.35 });
  return (
    <group position={at}>
      <Soft pts={[{ p: [0, 0, 0], r: r * 2.7, a: 0.5 * glow }]} color="#FFC63A" />
      {space ? <Halo r={r * 7} k={0.85 * glow} /> : null}
      <group rotation={[-a.pitch, a.yaw, 0, "YXZ"]} scale={r}>
        <mesh material={sunMat()}><sphereGeometry args={[1, 48, 36]} /></mesh>
        <group rotation={[0, 0, t * 0.14]} scale={1 + 0.025 * Math.sin(t * 3)}><Built g={raysGeo()} mat={painted(0.6, { emissive: "#FFA51C", glow: 0.75 })} shadow={false} /></group>
        {face ? <>
          {[-1, 1].map((s) => { const e = blink * (s > 0 ? 1 - 0.9 * wink : 1); return (
            <group key={s} position={[s * 0.31, 0.14, 0.9]}>
              <Ball at={[0, 0, 0]} r={[0.165, 0.215 * e, 0.09]} mat={white} shadow={false} /><Ball at={[look[0] * 0.065, look[1] * 0.08, 0.05]} r={[0.098, 0.128 * e, 0.06]} mat={ink} shadow={false} />{e > 0.5 ? <Ball at={[look[0] * 0.065 + 0.035, look[1] * 0.08 + 0.05, 0.106]} r={0.03} mat={white} shadow={false} /> : null}
              <Seg a={[-s * 0.14, 0.31 + 0.1 * brow, -0.06]} b={[s * 0.14, 0.3 + 0.07 * brow, -0.12]} r={0.026} mat={line} shadow={false} />
              <Ball at={[s * 0.27, -0.29, -0.16]} r={[0.13, 0.08, 0.05]} mat={clay("#FF8142", { emissive: "#FF8142", glow: 0.35 })} shadow={false} />
            </group>); })}
          {open > 0.05 ? <Ball at={[0, -0.31, 0.93]} r={[0.1 + 0.04 * open, 0.05 + 0.1 * open, 0.05]} mat={clay("#8A2F14")} shadow={false} /> : <mesh position={[0, -0.27, 0.97]} geometry={smileGeo(r10(smile))} material={line} />}
        </> : null}
      </group>
    </group>
  );
};
// the blue rim of air on the day side
const Atmo: React.FC<{ at: V3; r: number; sun: V3; k?: number }> = ({ at, r, sun, k = 1 }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ uniforms: { s: { value: new THREE.Vector3() }, k: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vN = normalMatrix * normal; vW = mat3(modelMatrix) * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); vV = -m.xyz; gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform vec3 s; uniform float k; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float d = clamp(-dot(normalize(vN), normalize(vV)) / 0.5, 0.0, 1.0); float day = smoothstep(-0.45, 0.6, dot(normalize(vW), s)); gl_FragColor = vec4(0.42, 0.74, 1.0, pow(d, 2.2) * (0.12 + 0.88 * day) * 0.85 * k); }" }), []);
  m.uniforms.s.value.set(...sun).normalize(); m.uniforms.k.value = k;
  return <mesh position={at} scale={r * 1.15} material={m} renderOrder={2}><sphereGeometry args={[1, 48, 36]} /></mesh>;
};
// towns that light up on the night side
const TOWNS: [number, number][] = [[55.7, 37.6], [51.5, 0], [48.9, 2.3], [52.5, 13.4], [41.9, 12.5], [40.4, -3.7], [41, 29], [30, 31.2], [35.7, 51.4], [33.3, 44.4], [40.2, 44.5], [41.7, 44.8], [40.4, 49.9], [25.2, 55.3], [24.7, 46.7], [24.9, 67], [28.6, 77.2], [19, 72.8], [22.6, 88.4], [13, 77.6], [13.1, 80.3], [23.8, 90.4], [31.5, 74.3], [13.8, 100.5], [21, 105.8], [1.3, 103.8], [-6.2, 106.8], [14.6, 121], [22.3, 114.2], [31.2, 121.5], [30.6, 114.3], [39.9, 116.4], [37.6, 127], [35.7, 139.7], [34.7, 135.5], [-33.9, 151.2], [-37.8, 145], [-32, 115.9], [-27.5, 153], [6.5, 3.4], [-26.2, 28], [-1.3, 36.8], [-33.9, 18.4], [33.6, -7.6], [36.8, 3], [38, 23.7], [52.2, 21], [50.4, 30.5], [59.3, 18], [44.4, 26.1], [40.7, -74], [42.4, -71], [38.9, -77], [25.8, -80.2], [33.7, -84.4], [41.9, -87.6], [29.8, -95.4], [32.8, -96.8], [39.7, -105], [34, -118.2], [37.8, -122.4], [47.6, -122.3], [43.7, -79.4], [19.4, -99.1], [4.7, -74], [-12, -77], [-33.4, -70.7], [-34.6, -58.4], [-23.5, -46.6], [-22.9, -43.2], [10.5, -66.9], [55, 82.9], [56.8, 60.6], [43.2, 76.9], [41.3, 69.2], [15.6, 32.5], [9, 38.7]];
const LAMPS2 = TOWNS.flatMap(([a, o], i) => Array.from({ length: 4 }, (_, j) => ({ a: a + (j ? (random(`ta${i}${j}`) - 0.5) * 7 : 0), o: o + (j ? (random(`to${i}${j}`) - 0.5) * 8 : 0), r: j ? 0.012 + 0.012 * random(`tr${i}${j}`) : 0.032 })));
type EarthP = { at?: V3; r?: number; spin?: number; lean?: number; rod?: boolean; sun: V3; near?: V3; night?: boolean; air?: number; ink?: React.ComponentProps<typeof Globe>["ink"]; children?: React.ReactNode };
const Earth: React.FC<EarthP> = ({ at = [0, 0, 0], r = 1, spin = 0, lean = 0, sun, near = sun, night = true, air = 1, children, ...p }) => { // near: the Sun's direction in the globe's own group, when that group is turned
  const n = Math.hypot(...near), s = near.map((x) => x / n);
  return (
    <>
      <Globe at={at} r={r} spin={spin} lean={lean} {...p}>
        {night ? <Soft color="#FFD27A" pts={LAMPS2.map((q) => { const w = globeWorld(q.a, q.o, [0, 0, 0], 1, spin, lean); return { p: onGlobe(q.a, q.o, 1.036).at, r: q.r * r * 1.25, a: smooth((-(w[0] * s[0] + w[1] * s[1] + w[2] * s[2]) - 0.02) / 0.22) }; })} /> : null}
        {children}
      </Globe>
      {air > 0.02 ? <Atmo at={at} r={r} sun={sun} k={air} /> : null}
    </>
  );
};

// ================================================================ space: a Milky Way across the picture, stars with depth in front of it
const milky = () => once("se-milky", () => new THREE.ShaderMaterial({
  uniforms: { o: { value: new THREE.Vector2() }, r: { value: 0.9 }, g: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.99999, 1.0); }",
  fragmentShader: `varying vec2 vU; uniform vec2 o; uniform float r; uniform float g;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
void main(){
  vec2 p = vec2((vU.x - 0.5) * 0.5625, vU.y - 0.5) + o; float c = cos(r), s = sin(r); vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x);
  float w = fb(q * 3.0 + 3.0), d = q.y + 0.16 * (w - 0.5), e = exp(-d * d * 34.0);
  float cl = e * (0.25 + 1.1 * fb(q * vec2(5.0, 9.0) + 9.0)), du = smoothstep(0.44, 0.7, fb(q * vec2(5.0, 13.0) + 31.0)) * exp(-d * d * 150.0);
  vec3 b = mix(vec3(0.055, 0.065, 0.20), vec3(0.12, 0.10, 0.31), smoothstep(-0.5, 0.5, vU.y - 0.5 + 0.3 * (w - 0.5)));
  vec3 k = b + g * cl * mix(vec3(0.30, 0.16, 0.46), vec3(0.15, 0.32, 0.60), smoothstep(0.35, 0.65, fb(q * 2.2 + 50.0)));
  k += g * exp(-d * d * 220.0) * vec3(0.30, 0.22, 0.20) * fb(q * 7.0 + 70.0); k *= 1.0 - 0.5 * du * g;
  gl_FragColor = vec4(k + (h(gl_FragCoord.xy * 0.013) - 0.5) * 0.012, 1.0);
}` }));
const BAND = 0.9; // the angle of the Milky Way on the page
const STARS = Array.from({ length: 2100 }, (_, i) => {
  const near = i > 1100, a = random(`sx${i}`) - 0.5, b = random(`sy${i}`) - 0.5, g = near ? (random(`sg${i}`) + random(`sh${i}`) + random(`si${i}`) - 1.5) * 15 : 0, u = a * 110, big = random(`sb${i}`);
  return { p: (near ? [Math.cos(BAND) * u - Math.sin(BAND) * g, Math.sin(BAND) * u + Math.cos(BAND) * g, -62] : [a * 66, b * 120, -62]) as V3, r: near ? 0.05 + 0.05 * big : big > 0.955 ? 0.24 : 0.055 + 0.07 * big, a: near ? 0.35 + 0.5 * big : 0.5 + 0.5 * big, f: 1 + 3 * random(`sf${i}`) };
});
type SpaceP = { view: View; base?: [number, number]; t: number; sun?: V3; sunK?: number; amb?: number; front?: number; keyDir?: V3; at?: V3; area?: number; shade?: number; way?: number; pan?: number; creases?: number; children: React.ReactNode };
const Space: React.FC<SpaceP> = ({ view, base = [0, 0.3], t, sun, sunK = 3.2, amb = 0.4, front = 0, keyDir = [-2.5, 4, 8], at = [0, 0, 0], area = 3, shade, way = 1, pan = 1.67, creases = 0.8, children }) => {
  const a = angles(view), m = milky(); m.uniforms.o.value.set(-pan * (a.yaw - base[0]), -pan * (a.pitch - base[1])); m.uniforms.r.value = BAND; m.uniforms.g.value = way;
  return (
    <Studio view={view} at={at} area={area} floor={false} bg="#141840" light={front} ambient={amb} keyDir={keyDir} shade={shade} creases={creases}>
      <mesh material={m} renderOrder={-100} frustumCulled={false}><planeGeometry args={[2, 2]} /></mesh>
      <group position={view.look} rotation={[-base[1], base[0], 0, "YXZ"]}><Soft color="#F3F0FF" pts={STARS.map((s) => ({ p: s.p, r: s.r, a: s.a * (0.8 + 0.2 * Math.sin(t * s.f + s.p[0])) }))} /></group>
      {sun ? <pointLight position={sun} intensity={sunK} decay={0} color="#FFE8C2" /> : null}
      {children}
    </Studio>
  );
};
const RO = 1.42; // the drawn orbit
const orbitPts = (r: number): V3[] => Array.from({ length: 97 }, (_, i) => [r * Math.cos((i / 96) * Math.PI * 2), 0, -r * Math.sin((i / 96) * Math.PI * 2)]);
const Orbit: React.FC<{ r?: number; c?: string; name?: string; tube?: number; to?: number }> = ({ r = RO, c = "#9FB0F0", name = "o", tube = 0.0085, to = 1 }) => <Tube name={`se-orb${name}`} pts={orbitPts(r)} r={tube} to={to} mat={clay(c, { emissive: c, glow: 0.6 })} shadow={false} />;

// ================================================================ the hero, his dog, and who else lives on the Earth
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; pose: ToyPose; hands?: HandSpec[]; eyes?: EyesP; dec?: boolean; suit?: boolean; shades?: "up" | "on"; look?: ToyLook; onHead?: React.ReactNode; children?: React.ReactNode };
const Shades: React.FC<{ up?: boolean }> = ({ up }) => { const m = gloss("#221C2B", { rough: 0.12, coat: 1 }); return <group position={up ? [0, 0.17, -0.055] : [0, 0, 0]} rotation={[up ? -0.55 : 0, 0, 0]}>{[-1, 1].map((s) => <React.Fragment key={s}><RBox at={[s * 0.083, 0.03, 0.212]} size={[0.128, 0.096, 0.022]} r={0.03} rot={[0, s * 0.22, 0]} mat={m} /><Seg a={[s * 0.145, 0.05, 0.196]} b={[s * 0.206, 0.045, 0.03]} r={0.008} mat={clay("#E8516E")} /></React.Fragment>)}<Seg a={[-0.03, 0.05, 0.224]} b={[0.03, 0.05, 0.224]} r={0.008} mat={clay("#E8516E")} /></group>; };
const Man: React.FC<ManP> = ({ dec, suit, shades, look, pose, hands = [], eyes = {}, onHead, children, ...p }) => {
  const now = useT(), shut = (((now + 0.7) % 3.3) + 3.3) % 3.3 < 0.12 ? 0.06 : 1, ps = { ...pose, hip: (pose.hip ?? 0) + 0.003 * Math.sin(now * 2.1) }, w = wrists(ps, [0, 0, 0], 0);
  const l: ToyLook = look ?? (suit ? { top: "#F1F3F8", legs: "#E3E7F0", hair: "#4A3428" } : dec ? { top: "#4F63B8", legs: "#3E4868", hair: "#4A3428", logo: false } : { top: INKY.teal, legs: "#D9BF93", hair: "#4A3428", sleeve: SKIN }), bare = l.sleeve === SKIN;
  return (
    <EyePerson look={l} pose={ps} {...p} eyes={{ ...eyes, open: (eyes.open ?? 1) * shut }}
      onHead={<>{dec ? <Hat /> : null}{shades ? <Shades up={shades === "up"} /> : null}{suit ? <><Ball at={[0, 0.02, 0]} r={0.31} mat={clay("#DCEEFF", { opacity: 0.17, rough: 0.02, coat: 1, env: 1.8 })} shadow={false} /><mesh position={[0, -0.235, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#C9A24B")} castShadow><torusGeometry args={[0.17, 0.028, 14, 40]} /></mesh></> : null}{onHead}</>}
      onTorso={<>{dec ? <Scarf /> : null}{bare ? [-1, 1].map((s) => <Ball key={s} at={[s * 0.188, 0.432, 0]} r={[0.08, 0.088, 0.08]} mat={clay(l.top ?? INKY.teal, { rough: 0.8 })} />) : null}</>}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} />{bare ? null : <Cuff at={w[h.i].e} dir={w[h.i].d} color={l.sleeve ?? l.top ?? INKY.teal} />}</group>)}
      {children}
    </EyePerson>
  );
};
const HUG: ToyPose["arms"] = [{ to: [0.06, 1.13, 0.2], pole: [-1, -0.6, 0.2] }, { to: [-0.06, 1.05, 0.23], pole: [1, -0.6, 0.2] }];
const HUGH: HandSpec[] = [{ i: 0, dir: [1, 0.15, 0.1], up: [0, 0.3, 1], pose: "flat" }, { i: 1, dir: [-1, 0.1, 0.1], up: [0, 0.3, 1], pose: "flat" }];
// breath in the cold: puffs from the mouth
const Breath: React.FC<{ t: number; at: V3; d: V3; s?: number; k?: number }> = ({ t, at, d, s = 1, k = 1 }) => <Soft color="#FFFFFF" pts={Array.from({ length: 5 }, (_, i) => { const u = (((t / 1.7 - i * 0.07) % 1) + 1) % 1, v = clamp01(u / 0.75), f = 0.45 + v; return { p: [at[0] + d[0] * f * s, at[1] + (d[1] + 0.07 * v) * s - 0.03, at[2] + d[2] * f * s], r: (0.022 + 0.1 * v) * s, a: u > 0.75 ? 0 : 0.6 * k * Math.sin(Math.PI * v) }; })} />;
type PupP = { at: V3; yaw?: number; s?: number; t: number; dec?: boolean; pant?: number; up?: number; sit?: boolean; run?: number; children?: React.ReactNode };
const Pup: React.FC<PupP> = ({ at, yaw = 0, s = 1, t, dec, pant = 0, up = 0, sit, run = 0, children }) => {
  const f = clay("#D0925A", { rough: 0.9 }), d = clay("#8A5A35", { rough: 0.9 }), k = gloss("#2B2530"), leg = (p: number) => 0.09 * run * Math.sin(t * 22 + p);
  return ( // nose to +x
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <group position={[0, 0.03 * run * Math.abs(Math.sin(t * 11)), 0]} rotation={[0, 0, sit ? 0.42 : 0]}><RBox at={[sit ? 0.06 : 0, sit ? 0.31 : 0.36, 0]} size={[0.56, 0.27, 0.25]} r={0.125} mat={f} /></group>
      {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[0.2, 0.32, q * 0.075]} b={[0.2 + leg(q * 1.6), 0.045, q * 0.075]} r={0.042} mat={f} />{sit ? <><Ball at={[-0.12, 0.12, q * 0.11]} r={[0.14, 0.11, 0.07]} mat={f} /><Seg a={[-0.1, 0.045, q * 0.13]} b={[0.05, 0.04, q * 0.13]} r={0.04} mat={f} /></> : <Seg a={[-0.19, 0.32, q * 0.075]} b={[-0.19 - leg(q * 1.6), 0.045, q * 0.075]} r={0.042} mat={f} />}</React.Fragment>)}
      <Seg a={[0.21, 0.4, 0]} b={[0.31, sit ? 0.62 : 0.56, 0]} r={0.098} r2={0.085} mat={f} />
      <group position={[-0.26, sit ? 0.16 : 0.42, 0]} rotation={[0.35 * Math.sin(t * 9), 0, 0]}><Seg a={[0, 0, 0]} b={[-0.17, 0.19, 0]} r={0.032} mat={d} /></group>
      <group position={[0.33, sit ? 0.68 : 0.61, 0]} rotation={[0, 0, 0.1 + up + 0.04 * pant * Math.sin(t * 16)]}>
        <Ball at={[0, 0, 0]} r={[0.17, 0.158, 0.158]} mat={f} /><RBox at={[0.16, -0.015, 0]} size={[0.2, 0.095, 0.135]} r={0.045} mat={f} /><Ball at={[0.265, 0.025, 0]} r={0.034} mat={k} />
        {pant > 0.1 ? <><RBox at={[0.14, -0.1, 0]} size={[0.16, 0.04, 0.1]} r={0.02} rot={[0, 0, -0.3]} mat={d} /><RBox at={[0.2, -0.115 - 0.02 * Math.sin(t * 16), 0]} size={[0.12, 0.02, 0.075]} r={0.01} rot={[0, 0, -0.7]} mat={clay("#F2849A", { rough: 0.4 })} /></> : null}
        {[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[0.115, 0.065, q * 0.095]} r={0.028} mat={k} shadow={false} /><Ball at={[0.136, 0.077, q * 0.098]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /><Seg a={[-0.02, 0.12, q * 0.12]} b={[-0.07, -0.05, q * 0.175]} r={0.046} mat={d} /></React.Fragment>)}
        {dec ? <group position={[-0.02, 0.1, 0]} rotation={[0, 0, 0.1]} scale={0.62}><mesh geometry={once("hat", () => new THREE.SphereGeometry(0.248, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay("#D7263D", { rough: 0.95 })} castShadow /><Ball at={[0, 0.26, 0]} r={0.07} mat={clay("#FFFFFF", { rough: 0.95 })} /></group> : null}
      </group>
      {dec ? <mesh position={[0.25, sit ? 0.52 : 0.47, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1.3]} material={clay("#D7263D", { rough: 0.95 })} castShadow><torusGeometry args={[0.115, 0.04, 12, 32]} /></mesh> : null}
      {children}
    </group>
  );
};
const Roo: React.FC<{ t: number }> = ({ t }) => { const f = clay("#CC8F58", { rough: 0.9 }), b = clay("#EFCDA3", { rough: 0.9 }), k = gloss("#2B2530"); return (
  <group>
    <Ball at={[0, 0.62, -0.02]} r={[0.23, 0.36, 0.22]} rot={[0.22, 0, 0]} mat={f} /><Ball at={[0, 0.58, 0.09]} r={[0.17, 0.27, 0.15]} rot={[0.22, 0, 0]} mat={b} /><Tube name="se-rootail" pts={[[0, 0.42, -0.16], [0, 0.22, -0.4], [0, 0.07, -0.66], [0, 0.06, -0.92]]} r={0.062} mat={f} />
    {[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[s * 0.19, 0.34, 0.02]} r={[0.11, 0.2, 0.17]} mat={f} /><RBox at={[s * 0.17, 0.05, 0.16]} size={[0.11, 0.09, 0.44]} r={0.04} mat={f} /><Ball at={[s * 0.085, 1.42, -0.03]} r={[0.05, 0.155, 0.03]} rot={[0, 0, -s * 0.2]} mat={f} /><Ball at={[s * 0.085, 1.42, -0.008]} r={[0.03, 0.11, 0.02]} rot={[0, 0, -s * 0.2]} mat={clay("#F3B3A4")} /></React.Fragment>)}
    <Seg a={[-0.19, 0.84, 0.06]} b={[-0.24, 0.63, 0.24]} r={0.045} mat={f} /><Seg a={[0.19, 0.84, 0.06]} b={[0.33, 0.9 + 0.04 * Math.sin(t * 5), 0.22]} r={0.045} mat={f} />
    <mesh position={[0.35, 1.02 + 0.04 * Math.sin(t * 5), 0.25]} material={clay("#FFB03A", { opacity: 0.85, rough: 0.1, coat: 1 })} castShadow><cylinderGeometry args={[0.06, 0.045, 0.16, 20]} /></mesh><Seg a={[0.35, 1.0, 0.25]} b={[0.4, 1.2, 0.22]} r={0.009} mat={clay(JUNE)} />
    <Seg a={[0, 0.9, 0.02]} b={[0, 1.14, 0.08]} r={0.1} mat={f} /><Ball at={[0, 1.2, 0.1]} r={[0.145, 0.15, 0.16]} mat={f} /><Ball at={[0, 1.15, 0.23]} r={[0.09, 0.08, 0.11]} mat={b} /><Ball at={[0, 1.18, 0.33]} r={[0.042, 0.03, 0.026]} mat={k} />
    <mesh position={[0, 1.105, 0.315]} scale={0.32} rotation={[0.3, 0, 0]} geometry={smileGeo(0.8)} material={k} /><group position={[0, 1.2, 0.03]} scale={0.95}><Shades /></group>
  </group>); };
const Penguin: React.FC<{ t: number }> = ({ t }) => { const k = clay("#2B3350", { rough: 0.6 }); return (
  <group rotation={[0, 0, 0.06 * Math.sin(t * 5)]}><Ball at={[0, 0.45, 0]} r={[0.27, 0.43, 0.24]} mat={k} /><Ball at={[0, 0.41, 0.07]} r={[0.2, 0.35, 0.2]} mat={clay("#FFFFFF", { rough: 0.7 })} /><Ball at={[0, 0.92, 0.02]} r={0.19} mat={k} /><Ball at={[0, 0.89, 0.1]} r={[0.14, 0.12, 0.12]} mat={clay("#FFFFFF", { rough: 0.7 })} /><mesh position={[0, 0.87, 0.24]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F28A1C")}><coneGeometry args={[0.05, 0.13, 16]} /></mesh>
    {[-1, 1].map((s) => <React.Fragment key={s}><Seg a={[s * 0.24, 0.6, 0]} b={[s * 0.42, 0.42 + 0.12 * Math.sin(t * 8), 0.05]} r={0.05} mat={k} /><Ball at={[s * 0.12, 0.03, 0.12]} r={[0.1, 0.035, 0.15]} mat={clay("#F28A1C")} /></React.Fragment>)}<group position={[0, 0.94, 0.0]} scale={0.95}><Shades /></group></group>); };
const Umbrella: React.FC<{ s?: number; ball?: boolean }> = ({ s = 1, ball = true }) => (
  <group scale={s}><Seg a={[0, 0, 0]} b={[0.06, 0.92, 0]} r={0.022} mat={clay("#F4EAD8")} />
    <group position={[0.06, 0.86, 0]} rotation={[0, 0, -0.07]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={once(`se-um${i}`, () => new THREE.SphereGeometry(0.5, 10, 12, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.12))} material={clay(i % 2 ? "#FFFFFF" : JUNE, { rough: 0.7, side: THREE.DoubleSide })} position={[0, -0.3, 0]} castShadow />)}</group>
    {ball ? <><RBox at={[-0.42, 0.05, 0.12]} size={[0.5, 0.05, 0.24]} r={0.02} rot={[0, 0.2, 0.08]} mat={clay("#FFD43B")} /><Ball at={[0.42, 0.09, 0.22]} r={0.095} mat={gloss("#F28A1C")} /></> : null}</group>
);
const Snowman: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}><Ball at={[0, 0.2, 0]} r={[0.27, 0.23, 0.27]} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[0, 0.52, 0]} r={0.19} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[0, 0.78, 0]} r={0.14} mat={clay("#FFFFFF", { rough: 0.9 })} />
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.05, 0.81, 0.125]} r={0.018} mat={gloss("#2B2530")} shadow={false} />)}<mesh position={[0, 0.77, 0.19]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F28A1C")}><coneGeometry args={[0.026, 0.13, 14]} /></mesh>
    {[0.48, 0.57].map((y) => <Ball key={y} at={[0, y, 0.187]} r={0.018} mat={gloss("#2B2530")} shadow={false} />)}<mesh position={[0, 0.94, 0]} material={clay("#2B2530")} castShadow><cylinderGeometry args={[0.09, 0.1, 0.13, 24]} /></mesh><mesh position={[0, 0.885, 0]} material={clay("#2B2530")}><cylinderGeometry args={[0.16, 0.16, 0.02, 28]} /></mesh>
    {[-1, 1].map((q) => <Seg key={q} a={[q * 0.16, 0.55, 0]} b={[q * 0.4, 0.68, 0.02]} r={0.014} mat={clay("#8A5F3F")} />)}<mesh position={[0, 0.665, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#D7263D", { rough: 0.95 })}><torusGeometry args={[0.13, 0.034, 12, 32]} /></mesh></group>
);
const Planted: React.FC<{ lat: number; lon: number; s: number; yaw?: number; children: React.ReactNode }> = ({ lat, lon, s, yaw = 0, children }) => { const g = onGlobe(lat, lon); return s <= 0.005 ? null : <group position={g.at} quaternion={g.q} scale={s}><group rotation={[0, yaw, 0]}>{children}</group></group>; };
const Cross: React.FC<{ at: V3; s: number; k: number; r?: number }> = ({ at, s, k, r = 0.036 }) => k <= 0.02 ? null : <group position={at}>{[1, -1].map((a) => <Seg key={a} a={[-s * a * k, -s * 0.85 * k, 0]} b={[s * a * k, s * 0.85 * k, 0]} r={r} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.4 })} shadow={false} />)}</group>;
const QM: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number }> = ({ at, s, c = LIGHT, yaw = 0 }) => { const m = gloss(c, { emissive: c, glow: 0.35 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, 0]}><Tube name="se-q" pts={QM} r={0.09} mat={m} /><Ball at={QM[0]} r={0.09} mat={m} /><Ball at={QM[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };

// ================================================================ two small planets: each hero stands on Yerevan, which is on top of his world
const PR = 0.5, PY = -0.93, PS = 0.7, JL: V3 = [-0.99, PY, 0], JN: V3 = [0.99, PY, 0], SUNP: V3 = [0, 0.5, -0.55];
const topQ = () => once("se-top", () => onGlobe(YER[0], YER[1]).q.clone().invert());
const Planet: React.FC<{ at: V3; dec?: boolean; children?: React.ReactNode }> = ({ at, dec, children }) => <group position={at}><group quaternion={topQ()}><Globe r={PR} ink={dec ? { north: "#F5F9FE", south: "#8FC06A", edge: "#9FB3C8" } : { north: "#A9CF5E", land: "#8FC06A", south: "#E9F0F7" }}>{children}</Globe></group><Atmo at={[0, 0, 0]} r={PR} sun={[SUNP[0] - at[0], SUNP[1] - at[1], SUNP[2] - at[2]]} k={0.9} /></group>;
const onTop = (at: V3): V3 => [at[0], at[1] + PR * 1.026, at[2]];
type WorldsP = { t: number; view: View; look: [number, number]; july?: boolean; page?: number; hi?: [number, number]; brow?: number; wink?: number; smile?: number; mood?: "cold" | "ask" | "little"; m?: number };
const Worlds: React.FC<WorldsP> = ({ t, view, look, july = true, page = 0, hi = [0, 0], brow = 0, wink = 0, smile = 0.8, mood = "cold", m = 1 }) => {
  const sh = 0.006 * Math.sin(t * 44), fan = Math.sin(t * 9), up = clamp01(page);
  const cold: ToyPose = { arms: up > 0.05 ? [{ to: mix3([0.06, 1.13, 0.2], [-0.3, 1.63, 0.1], up), pole: [-1, -0.4, -0.2] }, { to: mix3([-0.06, 1.05, 0.23], [0.3, 1.63, 0.1], up), pole: [1, -0.4, -0.2] }] : HUG, lean: 0.05 * (1 - up), head: { yaw: -0.22 * (1 - up), pitch: -0.1 * up }, face: { smile: up > 0.5 ? 0.2 : -0.7, worry: 0.8, blush: 1, open: up > 0.5 ? 0.75 : 0 } };
  const ask: ToyPose = { arms: [{ swing: 0.1, bend: 0.3 }, { to: [0.17, 1.86 + 0.012 * Math.sin(t * 8), 0.12], pole: [1, 0.1, 0.1] }], head: { yaw: -0.42, pitch: -0.12, roll: 0.1 }, face: { smile: -0.2, worry: 0.6, blush: 1 } };
  const g = 0.1 + 0.02 * Math.sin(t * 5), little: ToyPose = { arms: [{ to: [-g * 0.5 - 0.035, 1.2, 0.36], pole: [-1, -0.7, 0] }, { to: [g * 0.5 + 0.035, 1.2, 0.36], pole: [1, -0.7, 0] }], head: { pitch: 0.06 }, face: { smile: 0.55, brow: 0.3, blush: 1 } };
  const pose = mood === "cold" ? cold : mood === "ask" ? ask : { ...little, arms: little.arms?.map((a, i) => ("to" in a ? { ...a, to: mix3(i ? [0.17, 1.86, 0.12] : [-0.25, 0.85, 0.1], a.to as V3, m) } : a)) as ToyPose["arms"] };
  return (
    <>
      <Orbit r={1.13} tube={0.006} />
      <SunC at={SUNP} r={0.385} t={t} view={view} look={look} brow={brow} wink={wink} smile={smile} space />
      {july ? <>
        <Planet at={JL}><Planted lat={50} lon={-8} s={2.45} yaw={0.4}><Umbrella ball={false} /></Planted><Planted lat={14} lon={8} s={1.2} yaw={0.2}><Ball at={[0, 0.095, 0]} r={0.1} mat={gloss("#F28A1C")} /></Planted><Planted lat={22} lon={74} s={0.8} yaw={-0.7}><Pup at={[0, 0, 0]} yaw={-0.6} t={t} s={1.15} pant={1} up={0.15} sit /></Planted></Planet>
        <Man at={[JL[0] + 0.03, onTop(JL)[1] + 0.05 * hi[0], 0.03]} yaw={0.12} scale={PS} shades="up" eyes={{ yaw: 0.42, pitch: 0.12 }}
          pose={{ arms: [{ to: [-0.24, 1.47, 0.3], pole: [-1, -0.6, 0.1] }, hi[0] > 0.02 ? { to: mix3([0.27, 1.0, 0.1], [0.36, 1.7, 0.12], hi[0]), pole: [1, -0.2, -0.2] } : { to: [0.27, 1.0, 0.1], pole: [1, -0.1, -0.5] }], head: { yaw: 0.22, pitch: -0.04 }, face: { smile: 0.9, open: 0.35 + 0.35 * hi[0], brow: 0.3, blush: 1, sweat: (t * 0.8) % 1 } }}
          hands={[{ i: 0, dir: [0.35 + 0.22 * fan, 1, 0.1], up: [-0.8, 0.2 * fan, 0.5], pose: "flat" }, { i: 1, dir: hi[0] > 0.3 ? [0.2, 1, 0.1] : [-0.8, -0.2, 0.6], up: hi[0] > 0.3 ? [0, 0, -1] : [0.4, 1, 0], pose: "open" }]} />
      </> : null}
      <Planet at={JN} dec><Planted lat={27} lon={94} s={1.5} yaw={-0.35}><Snowman /></Planted></Planet>
      <Man at={[JN[0] - 0.02 + (up > 0.3 || mood !== "cold" ? 0 : sh), onTop(JN)[1] + 0.05 * hi[1], 0.03]} yaw={-0.12} scale={PS} dec eyes={{ yaw: up > 0.3 ? 0 : mood === "little" ? 0 : -0.42, pitch: up > 0.3 ? 0.36 : mood === "little" ? -0.05 : 0.14 }} pose={pose}
        hands={up > 0.05 ? [{ i: 0, dir: [0.15, 1, 0.1], up: [-0.6, 0, -0.8], pose: "open" }, { i: 1, dir: [-0.15, 1, 0.1], up: [0.6, 0, -0.8], pose: "open" }] : mood === "cold" ? HUGH : mood === "ask" ? [{ i: 1, dir: [-0.6, 0.2, -0.3], up: [0.6, 0.8, 0], pose: "open" }] : [{ i: 0, dir: [0, 0.75, 0.6], up: [-1, 0, 0], pose: "flat" }, { i: 1, dir: [0, 0.75, 0.6], up: [1, 0, 0], pose: "flat" }]}>
        {page > 0.02 ? <Page n="3" month="հունվար" band={DEC} at={[0, 2.16, 0.12]} rot={[-0.06, 0, 0.03 * Math.sin(t * 5)]} s={0.88 * Math.min(1.08, page)} /> : null}
      </Man>
      <Breath t={t} at={[JN[0] - 0.05, onTop(JN)[1] + 1.05, 0.2]} d={[-0.42, 0, 0.1]} s={0.75} k={up > 0.4 || mood !== "cold" ? 0 : 0.9} />
      {/* the January world brings its own weather */}
      {page > 0.3 || mood !== "cold" ? null : <group position={[1.03, 1.13 + 0.015 * Math.sin(t * 1.4), -0.1]} scale={1.1}>{([[0, 0, 0.15], [-0.17, -0.03, 0.11], [0.17, -0.02, 0.125], [0.3, -0.05, 0.08], [-0.3, -0.055, 0.075], [0.06, 0.07, 0.12]] as const).map(([x, y, q], i) => <Ball key={i} at={[x, y, 0]} r={[q, q * 0.82, q * 0.9]} mat={clay("#C7D4EA", { rough: 0.9 })} />)}</group>}
      <Flakes t={t} box={[[0.6, -0.45, -0.3], [1.5, 1.08, 0.5]]} n={60} r={0.013} v={0.32} />
    </>
  );
};
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, -0.02, 0], h: 3.14, yaw: -0.07, pitch: 0.12, fov: 30 }, { at: 0, dur: 6, c: [0, 0.0, 0], h: 2.98, yaw: 0.07, pitch: 0.08 }]);
  const lo = t < T.july - 0.15 ? 0.7 * Math.sin(t * 1.9) : t < T.jan - 0.1 ? -1 : t < T.jan + 0.75 ? 1 : Math.sin((t - T.jan) * 4.2) > 0 ? 1 : -1, b = (a: number) => 1 + 0.14 * bump(t, a, 0.5);
  return (
    <>
      <Space view={cam} t={t} base={[0, 0.1]} sun={SUNP} sunK={2.2} amb={0.72} front={1.25}><Worlds t={t} view={cam} look={[lo, -0.45]} brow={t > T.jan + 0.7 ? 1 : 0.2} hi={[bump(t, T.july - 0.05, 0.8), bump(t, T.jan - 0.05, 0.6)]} /></Space>
      {([[JL, "հուլի՞ս", T.july, JUNE], [JN, "հունվա՞ր", T.jan, DEC]] as const).map(([p, s, a, c], i) => <Tag key={i} p={[p[0], PY - 0.33, PR]} view={cam} on={Math.min(1.12, b(a) * (0.97 + 0.03 * Math.sin(t * 6 + i * 3))) * (1 - ramp(t, T.answer.start - 0.35, 0.22))} size={56} bg={c} ink="#FFFFFF" line="#FFFFFF">{s}</Tag>)}
    </>
  );
};
const Nearest: React.FC<ShotP> = ({ t, T }) => {
  const s = T.answer.start, cam = shotAt(t, [{ at: 0, c: [0.0, 0.0, 0], h: 2.98, yaw: 0.07, pitch: 0.08, fov: 30 }, { at: s - 0.15, dur: 1.1, c: [0.76, 0.3, 0], h: 2.08, yaw: -0.05, pitch: 0.06 }]);
  return <Space view={cam} t={t} base={[0, 0.1]} sun={SUNP} sunK={2.2} amb={0.72} front={1.25}><Worlds t={t} view={cam} look={[0.9, 0.25]} brow={0.8} smile={1} page={pop(t, s - 0.02)} /></Space>;
};
const Doubt: React.FC<ShotP> = ({ t, T }) => {
  const s = T.doubt.start, k = smooth((t - T.changes + 0.1) / 0.45), cam = shotAt(t, [{ at: 0, c: [0.5, 0.05, 0], h: 2.5, yaw: 0.1, pitch: 0.1, fov: 30 }, { at: s, dur: 2.8, c: [0.56, 0.08, 0], h: 2.3, yaw: 0.0, pitch: 0.08 }, { at: T.changes - 0.1, dur: 1.4, c: [0.78, 0.14, 0], h: 1.95, yaw: -0.05, pitch: 0.06 }]);
  return (
    <Space view={cam} t={t} base={[0, 0.1]} sun={SUNP} sunK={2.2} amb={0.72} front={1.25}>
      <Worlds t={t} view={cam} look={[1, -0.05]} july={false} brow={k > 0.5 ? 0.3 : 1} wink={bump(t, T.little - 0.05, 0.7)} smile={k > 0.5 ? 1 : 0.4} mood={k > 0.02 ? "little" : "ask"} m={k} />
      <QMark at={[1.42, 0.92 + 0.02 * Math.sin(t * 3), 0.05]} s={0.26 * pop(t, T.nothing - 0.15) * (1 - k)} yaw={0.4 * Math.sin(t * 1.8)} />
    </Space>
  );
};

// ================================================================ Yerevan in the snow
const Cold: React.FC<ShotP> = ({ t, T }) => {
  const sh = 0.008 * Math.sin(t * 42), no = pop(t, T.not - 0.1), th = pop(t, T.so - 0.05), X = -1.75, G = 0.17;
  const cam = shotAt(t, [{ at: 0, c: [-2.2, 3.35, 0], h: 8.4, yaw: 0.1, pitch: 0.02 }, { at: T.when - 0.1, dur: 2.5, c: [X + 0.2, 1.62, 0], h: 3.0, yaw: -0.06, pitch: 0.03 }, { at: T.so - 0.2, dur: 1.6, c: [X + 0.42, 1.78, 0], h: 2.75, yaw: 0.03, pitch: 0.03 }]);
  return (
    <>
      <Studio view={cam} at={[X, 1.2, 0]} area={5} floor={false} keyColor="#FFE9CC">
        <Sky c={["#F8E4DC", "#CFDDF2", "#9FBEE4"]} /><Ararat at={[-14.5, 4.2, -62]} s={0.5} /><Street snow={1} lit={0.8} />
        <Man at={[X + sh, G, 0.3]} yaw={0.15} dec eyes={{ yaw: th > 0.5 ? 0.42 : 0.3 * Math.sin(t * 1.2), pitch: th > 0.5 ? 0.3 : 0 }} pose={{ arms: HUG, lean: 0.05, head: { yaw: th > 0.5 ? 0.18 : 0, pitch: th > 0.5 ? -0.12 : 0.03 }, face: { smile: -0.7, worry: 0.8, blush: 1 } }} hands={HUGH} />
        <Pup at={[X - 0.62 - sh, G - 0.01, 0.55]} yaw={-0.75} t={t} s={1.05} dec sit up={0.12} />
        <group position={[X + 1.12, G - 0.03, 0.35]} rotation={[0, -0.4, 0]}><Snowman s={1.05} /></group>
        <Breath t={t} at={[X + 0.03, G + 1.52, 0.55]} d={[0.46, 0, 0.15]} s={1.1} /><Flakes t={t} box={[[-6.5, 0, -2.6], [2.5, 7.5, 3]]} n={260} r={0.03} />
        {/* the wrong idea in a cloud: a near Sun, summer on the Earth */}
        {th > 0.02 ? <group position={[X + 0.86, G + 2.24, 0.15]} scale={1.1 * Math.min(1.05, th)}>
          {([[0, 0, 0.42], [-0.44, 0.02, 0.33], [0.46, 0.0, 0.34], [-0.2, 0.24, 0.32], [0.24, 0.24, 0.32], [-0.22, -0.22, 0.3], [0.22, -0.22, 0.3]] as const).map(([x, y, r], i) => <Ball key={i} at={[x, y, -0.16]} r={[r, r * 0.92, 0.07]} mat={clay("#FFFFFF", { rough: 0.95 })} />)}<Ball at={[-0.62, -0.42, -0.1]} r={[0.1, 0.085, 0.05]} mat={clay("#FFFFFF", { rough: 0.95 })} /><Ball at={[-0.78, -0.56, -0.08]} r={[0.055, 0.05, 0.04]} mat={clay("#FFFFFF", { rough: 0.95 })} />
          <Ball at={[0, 0.02, -0.12]} r={[0.66, 0.4, 0.05]} mat={clay("#A9D8F3", { rough: 0.95 })} shadow={false} />
          <SunC at={[-0.27, 0.07, 0.03]} r={0.19} t={t} view={cam} look={[1, -0.2]} smile={no > 0.4 ? -0.6 : 0.9} glow={0.6} />
          <group position={[0.29, -0.12, 0.03]}><Globe r={0.2} spin={-1.2} lean={0.1} ink={{ land: "#F4B33F", edge: "#C98A2C", sea: "#53C2DD" }} /><group position={[0.02, 0.2, 0]}><Umbrella s={0.3} ball={false} /></group></group>
          <Cross at={[0, 0, 0.32]} s={0.42} k={no} r={0.036} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.winter - 0.1) * (1 - ramp(t, T.so - 0.1, 0.2))} size={60} bg="#BFE0F7">Երևան՝ ձմեռ</Tag>
    </>
  );
};

// ================================================================ distance: the orbit from above, the Sun 1.67% off its middle
const Tape: React.FC<{ x0: number; x1: number; c: string; n: number }> = ({ x0, x1, c, n }) => { const L = Math.abs(x1 - x0), s = Math.sign(x1 - x0); return L < 0.01 ? null : <group><RBox at={[(x0 + x1) / 2, 0.02, 0]} size={[L, 0.014, 0.085]} r={0.004} mat={clay(c, { emissive: c, glow: 0.45 })} shadow={false} />{Array.from({ length: 15 }, (_, i) => { const d = ((i + 1) * 10 * n); return d < L ? <RBox key={i} at={[x0 + s * d, 0.03, i % 5 === 4 ? 0 : 0.02]} size={[0.009, 0.006, i % 5 === 4 ? 0.085 : 0.045]} r={0.001} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} /> : null; })}</group>; };
const Above: React.FC<ShotP> = ({ t, T }) => {
  const R = 1.2, ex = 0.0167 * R, s = T.distance.start, lap = smooth((t - s + 0.05) / 2.2), go = smooth((t - T.n152 + 1.35) / 1.15), an = Math.PI * 2 * lap + Math.PI * go, E: V3 = [R * Math.cos(an), 0, -R * Math.sin(an)], unit = R / 149.6;
  const cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 2.5, yaw: 0.4, pitch: 0.78, fov: 32 }, { at: s - 0.1, dur: 2.2, c: [0, 0, 0], h: 2.98, yaw: 0, pitch: 1.5 }, { at: T.n147 - 0.6, dur: 3, c: [0.08, 0, 0], h: 2.8, yaw: 0, pitch: 1.5 }, { at: T.n152 - 0.6, dur: 2, c: [-0.06, 0, 0], h: 2.84, yaw: 0, pitch: 1.5 }]);
  const g1 = smooth((t - T.n147 + 0.35) / 0.8), g2 = smooth((t - T.n152 + 0.15) / 0.8);
  return (
    <>
      <Space view={cam} t={t} base={[0, 1.15]} pan={0.35} sun={[ex, 0.12, 0]} sunK={3.3} amb={0.24} front={0.5} keyDir={[0, 9, 1]}>
        <Orbit r={R} name="t" tube={0.0095} to={lap} />
        {/* a perfect circle round the Sun, dashed, to compare with */}
        {Array.from({ length: 48 }, (_, i) => { const b = (i / 48) * Math.PI * 2, k = smooth((t - T.circle + 0.3 - i * 0.008) / 0.3), p = (o: number): V3 => [ex + R * Math.cos(b + o), 0.01, -R * Math.sin(b + o)]; return k > 0.02 ? <Seg key={i} a={p(0)} b={p(0.07 * k)} r={0.0095} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.8 })} shadow={false} /> : null; })}
        <SunC at={[ex, 0, 0]} r={0.235} t={t} view={cam} look={[Math.cos(an), Math.sin(an)]} smile={0.9} space />
        <Tape x0={ex + 0.3} x1={lerp(ex + 0.3, ex + 147.1 * unit - 0.2, g1)} c={DEC} n={unit} /><Tape x0={ex - 0.3} x1={lerp(ex - 0.3, ex - 152.1 * unit + 0.2, g2)} c={JUNE} n={unit} />
        {go > 0.05 ? <Ball at={[R, 0, 0]} r={0.05} mat={clay(DEC, { emissive: DEC, glow: 0.7 })} shadow={false} /> : null}
        <Earth at={E} r={0.21} spin={1.2 + t * 0.9} lean={TILT} sun={[ex - E[0], -E[1], -E[2]]} />
      </Space>
      <Tag p={[0.61, 0, 0]} view={cam} dy={-100} on={g1} size={46} bg="#BFE0F7">147 մլն կմ</Tag><Tag p={[-0.59, 0, 0]} view={cam} dy={-100} on={g2} size={46} bg="#F9C6DA">152 մլն կմ</Tag>
      <Tag p={[R, 0, 0]} view={cam} dy={92} dx={-34} on={pop(t, T.n147 - 0.8)} size={42} bg={DEC} ink="#FFFFFF" line="#FFFFFF">հունվար</Tag><Tag p={[-R, 0, 0]} view={cam} dy={92} dx={34} on={pop(t, T.n152 - 0.4)} size={42} bg={JUNE} ink="#FFFFFF" line="#FFFFFF">հուլիս</Tag>
      <Tag x={540} y={236} on={pop(t, T.circle - 0.05) * (1 - ramp(t, T.n152 - 1.3, 0.25))} size={56}>գրեթե շրջան</Tag>
    </>
  );
};
// the Moon, where space things are measured
const moonGeo = () => once("se-moon", () => {
  const g = new THREE.PlaneGeometry(44, 34, 230, 180).rotateX(-Math.PI / 2).translate(0, 0, -9), P = g.attributes.position, cr = Array.from({ length: 46 }, (_, i) => ({ x: (random(`mx${i}`) - 0.5) * (i < 16 ? 9 : 34), z: i < 16 ? 2.6 - 7 * random(`mz${i}`) : 2 - 24 * random(`mz${i}`), r: 0.22 + 1.5 * random(`mr${i}`) ** 2.2 })).filter((c) => !(Math.abs(c.x) < 1.9 + c.r && Math.abs(c.z) < 0.8 + c.r));
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); let y = 0.03 * Math.sin(x * 1.3 + z) + 0.025 * Math.sin(z * 2.1 - x * 0.7) - 0.0035 * (x * x + z * z);
    for (const c of cr) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < 1) y -= 0.24 * c.r * (1 - d * d); if (d < 1.9) y += 0.08 * c.r * Math.exp(-(((d - 1) / 0.2) ** 2)); } P.setY(i, y); }
  g.computeVertexNormals(); return g;
});
const SUNM: V3 = [-5, 4.2, 5.2];
const Moon: React.FC<{ view: View; t: number; area?: number; at?: V3; earth?: V3; children: React.ReactNode }> = ({ view, t, area = 2.6, at = [0, 0.8, 0], earth = [-1.35, 2.75, -5], children }) => (
  <Space view={view} t={t} base={[0, 0.08]} amb={0.5} front={3.1} keyDir={SUNM} at={at} area={area} shade={0.86}><mesh geometry={moonGeo()} material={clay("#B9BED0", { rough: 1, env: 0.3 })} receiveShadow castShadow /><Earth at={earth} r={0.62} spin={-1.4 + 0.12 * t} lean={TILT} sun={SUNM} night={false} />{children}</Space>
);
const Trestle: React.FC<{ x: number; z?: number; h: number }> = ({ x, z = 0, h }) => <group position={[x, 0, z]}>{[-1, 1].map((s) => <Seg key={s} a={[0, h - 0.03, s * 0.03]} b={[0, 0.0, s * 0.2]} r={0.024} mat={clay("#C99A5E", { rough: 0.8 })} />)}<RBox at={[0, h - 0.02, 0]} size={[0.07, 0.05, 0.24]} r={0.015} mat={clay("#B9844A", { rough: 0.8 })} /></group>;
const Rods: React.FC<ShotP> = ({ t, T }) => {
  const s = T.diff, U = 2.3 / 152.1, x0 = -1.47, x1 = x0 + 147.1 * U, x2 = x0 + 152.1 * U, k = smooth((t - T.three + 0.55) / 0.4), y1 = 0.86, y2 = 1.02, mid = (x1 + x2) / 2, d1 = 1 - smooth((t - s + 0.05) / 0.45);
  const cam = shotAt(t, [{ at: 0, c: [-0.32, 1.02, 0], h: 2.62, yaw: -0.1, pitch: 0.09 }, { at: s + 0.35, dur: 1.7, c: [0.42, 1.12, 0], h: 1.42, yaw: 0.03, pitch: 0.12 }]);
  const pose: ToyPose = { arms: [{ to: [-0.29, 1.15, 0.36], pole: [-1, -0.5, 0] }, { to: [0.2, 1.0, 0.37], pole: [1, -0.6, 0] }], lean: 0.1, head: { pitch: 0.2 - 0.12 * bump(t, T.three + 0.35, 1.4), yaw: -0.04 }, face: { smile: 0.2, brow: 0.9 * bump(t, T.three + 0.35, 1.4), blush: 0.6 } };
  return (
    <>
      <Moon view={cam} t={t}>
        <Trestle x={x0 + 0.35} h={y1 - 0.07} z={0.1} /><Trestle x={x0 + 1.75} h={y1 - 0.07} z={0.1} />
        <Man at={[mid, 0, -0.32]} suit pose={pose} eyes={{ pitch: t > T.three + 0.4 && t < T.three + 1.6 ? 0.05 : -0.42 }} hands={[{ i: 0, dir: [-0.1, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.05, 0.55, 0.85], up: [1, 0, 0], pose: "flat" }]} />
        <RBox at={[(x0 + x2) / 2, y1, 0.1]} size={[x2 - x0, 0.14, 0.14]} r={0.03} mat={gloss(JUNE)} /><RBox at={[(x0 + x1) / 2, y2 + 0.5 * d1, 0.1]} size={[x1 - x0, 0.14, 0.14]} r={0.03} mat={gloss(DEC)} />
        {k > 0.02 ? <RBox at={[x1 + ((x2 - x1) * k) / 2, y2, 0.1]} size={[(x2 - x1) * k, 0.155, 0.155]} r={0.004} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 0.85 })} /> : null}
        <RBox at={[x0 - 0.025, (y1 + y2) / 2, 0.1]} size={[0.03, 0.42, 0.24]} r={0.01} mat={metal("#D5DAE4")} />
      </Moon>
      <Tag p={[-0.62, y2, 0.2]} view={cam} dy={-66} on={(1 - d1) * (1 - ramp(t, s + 0.7, 0.2))} size={40} bg="#BFE0F7">147 մլն կմ</Tag><Tag p={[-0.62, y1, 0.2]} view={cam} dy={66} on={(1 - d1) * (1 - ramp(t, s + 0.7, 0.2))} size={40} bg="#F9C6DA">152 մլն կմ</Tag>
      <Tag x={540} y={236} on={pop(t, T.three - 0.35)} size={52} bg="#FFD43B">տարբերությունը՝ մոտ 3%</Tag>
    </>
  );
};

// ================================================================ one season for the whole planet?
const HOT = { land: "#F4B33F", edge: "#C98A2C", sea: "#53C2DD" }, SPLIT = { land: "#8FC06A", north: "#F6FAFF", south: "#F4B33F", edge: "#8FA0B4" };
const BEACH: [number, number][] = [[62, 105], [22, 79], [5, 24], [-18, 30], [38, 118], [60, 58]];
const cloudGeo = () => build("se-cloud", () => ([[0, 0, 0.42], [-0.46, -0.08, 0.3], [0.46, -0.07, 0.33], [0.82, -0.16, 0.2], [-0.8, -0.17, 0.19], [0.16, 0.2, 0.32], [-0.2, 0.14, 0.27]] as const).map(([x, y, q]): Part => ({ g: SP(1), c: "#FFFFFF", at: [x, y, 0], s: [q, q * 0.8, q * 0.8] })));
const Clouds: React.FC<{ t: number }> = ({ t }) => <>{([[-1.75, 1.5, -2.6, 0.75], [1.9, 0.35, -3.2, 0.9], [-2.0, -0.55, -2.8, 0.8], [0.35, 2.35, -4.2, 0.8], [1.75, -1.35, -2.4, 0.62]] as const).map(([x, y, z, k], i) => <Built key={i} g={cloudGeo()} at={[x + 0.05 * (t - 28) * (i % 2 ? 1 : 0.7), y, z]} scale={k} mat={painted(0.95, { env: 0.7 })} shadow={false} />)}</>;
const Both: React.FC<ShotP> = ({ t, T }) => {
  const real = smooth((t - T.but + 0.05) / 0.5), near = smooth((t - T.far + 0.3) / 1.5) * (1 - smooth((t - T.but + 0.35) / 0.5)), hyp = smooth((t - T.all + 0.35) / 0.8) * (t < T.but ? 1 : 0), y = pop(t, T.yw - 0.35), a = pop(t, T.aw - 0.3), pY = smooth((t - T.yw + 0.75) / 0.9) * (1 - smooth((t - T.aw + 0.35) / 0.95)), pA = smooth((t - T.aw + 0.35) / 0.95) * (1 - smooth((t - T.ausEnd + 0.2) / 0.9)), spin = (-88 + 270) * RAD + 0.04 * Math.sin(t * 0.7) - 0.42 * pY + 0.4 * pA; // the globe turns each of the two to its edge, where one sees him stand
  const Y = globeWorld(YER[0], YER[1], [0, 0, 0], 1.02, spin), A = globeWorld(AUS[0], AUS[1], [0, 0, 0], 1.02, spin), s = 0.44, sum = (i: number) => pop(t, T.all + 0.05 + 0.11 * i) * (1 - smooth((t - T.but + 0.15) / 0.3));
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.12, 0], h: 3.5, yaw: -0.22, pitch: 0.14 }, { at: T.aus.start, dur: 5.5, c: [0.05, 0.12, 0], h: 3.0, yaw: 0.05, pitch: 0.12 }, { at: T.yw - 0.75, dur: 0.9, c: [Y[0] * 1.32, Y[1] * 1.36, Y[2]], h: 1.55, yaw: -0.18, pitch: 0.1 }, { at: T.aw - 0.35, dur: 0.95, c: [A[0] * 1.26, A[1] * 1.3, A[2]], h: 1.6, yaw: 0.1, pitch: 0.04 }, { at: T.ausEnd - 0.2, dur: 0.9, c: [0.02, 0.1, 0], h: 3.05, yaw: 0.0, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} keyDir={[2.6, 3.8, 5.6]} light={2.7} keyColor={near > 0.4 ? "#FFE0A8" : undefined}>
        <Sky c={["#E3F1FA", "#D3E8F7", "#BCDCF2"]} to={["#FFE7C2", "#FFDCB0", "#FFCB98"]} k={r10(near)} /><Clouds t={t} />
        <Globe r={1} spin={spin} ink={real > 0.02 ? SPLIT : undefined} over={real > 0.02 ? { ink: HOT, k: 1 - real } : { ink: HOT, k: hyp }}>
          {BEACH.map(([la, lo], i) => <Planted key={i} lat={la} lon={lo} s={0.42 * sum(i)} yaw={0.4 * i}><Umbrella /></Planted>)}
          <Planted lat={-74} lon={88} s={0.42 * sum(5)} yaw={Math.PI}><Penguin t={t} /></Planted>
          {t < T.but + 0.2 ? <Planted lat={YER[0]} lon={YER[1]} s={s * sum(2)} yaw={0.5}><Man at={[0, 0, 0]} shades="on" pose={{ arms: [{ to: [-0.34, 1.68, 0.1], pole: [-1, 0, 0] }, { to: [0.34, 1.68 + 0.05 * Math.sin(t * 9), 0.1], pole: [1, 0, 0] }], face: { smile: 1, open: 0.7, blush: 0.8 } }} hands={[{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1] }]} /></Planted>
            : <Planted lat={YER[0]} lon={YER[1]} s={s * y} yaw={0.55 + 0.45 * pY}><Man at={[0.008 * Math.sin(t * 42), 0, 0]} dec pose={{ arms: HUG, lean: 0.05, face: { smile: -0.7, worry: 0.8, blush: 1 } }} hands={HUGH} eyes={{ yaw: t > T.aw ? 0.4 : 0.15 * Math.sin(t * 2), pitch: t > T.aw ? -0.3 : 0 }} /><group position={[-0.72, -0.08, 0.1]} rotation={[0, 0.2, 0.06]}><Snowman s={0.95} /></group></Planted>}
          <Planted lat={AUS[0]} lon={AUS[1]} s={s * (t < T.but + 0.2 ? sum(4) : a)} yaw={-0.6 - 0.8 * pA}><Roo t={t} /><group position={[0.75, -0.06, -0.55]}><Umbrella s={1.5} ball={false} /></group><Ball at={[-0.5, 0.08, 0.3]} r={0.14} mat={gloss("#F28A1C")} /></Planted>
        </Globe>
        {real > 0.3 ? <Flakes t={t} box={[[Y[0] - 0.75, Y[1] - 0.15, Y[2] - 0.4], [Y[0] + 0.4, Y[1] + 1.05, Y[2] + 0.5]]} n={70} r={0.014} v={0.4} /> : null}
        {near > 0.02 ? <SunC at={[lerp(2.9, 1.42, near), lerp(3.0, 1.42, near), -0.7]} r={0.56} t={t} view={cam} look={[-0.9, -0.8]} smile={1} open={hyp > 0.5 ? 0.6 : 0} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.summer - 0.1) * (1 - ramp(t, T.but - 0.1, 0.2))} size={58} bg="#FFD9A8">ամենուր ամա՞ռ</Tag>
      <Tag x={330} y={300} on={y * (t > T.ausEnd - 0.1 || t < T.aw - 0.3 ? 1 : 0)} bg="#BFE0F7" size={50}>Երևան՝ ձմեռ</Tag><Tag x={t > T.ausEnd ? 690 : 540} y={t > T.ausEnd ? 1068 : 300} on={a} bg="#FFD9A8" size={50}>Ավստրալիա՝ ամառ</Tag>
    </>
  );
};

// ================================================================ the tilt: a school globe pulled over
const chalk = () => canvasMat("se-chalk", 1024, 640, (g) => {
  g.clearRect(0, 0, 1024, 640); g.strokeStyle = "#EAF3EE"; g.fillStyle = "#FFE28A"; g.lineCap = "round"; g.lineWidth = 6; g.globalAlpha = 0.75;
  g.beginPath(); g.ellipse(270, 300, 190, 84, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(270, 300, 34, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.beginPath(); g.moveTo(270 + 46 * Math.cos(a), 300 + 46 * Math.sin(a)); g.lineTo(270 + 62 * Math.cos(a), 300 + 62 * Math.sin(a)); g.strokeStyle = "#FFE28A"; g.stroke(); }
  g.strokeStyle = "#EAF3EE"; for (const [x, y] of [[80, 300], [460, 300], [270, 216], [270, 384]]) { g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x - 16, y + 38); g.lineTo(x + 16, y - 38); g.stroke(); }
});
const Lean: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.cause + 0.25) / 1.15), arc = smooth((t - T.n23 + 0.25) / 0.6), a = TILT * k, G: V3 = [-0.24, 1.17, 0], R = 0.4, HX = 0.42, HZ = -0.24;
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.2, 0], h: 2.25, yaw: -0.16, pitch: 0.09 }, { at: T.tilt.start, dur: 3, c: [0.0, 1.24, 0], h: 1.86, yaw: 0.0, pitch: 0.07 }, { at: T.n23 - 0.6, dur: 2.4, c: [-0.1, 1.29, 0], h: 1.56, yaw: 0.07, pitch: 0.05 }]);
  const top = (an: number, r: number): V3 => [G[0] + r * Math.sin(an), G[1] + r * Math.cos(an), 0], tip = top(a, R * 1.36), m = screenOf(top(TILT / 2, R * 1.78), cam), grab = clamp01((t - T.tilt.start - 0.1) / 0.5), loose = smooth((t - T.n23 - 0.6) / 0.6);
  const yaw = -0.3, loc = (p: V3): V3 => { const x = p[0] - HX, z = p[2] - HZ, c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1], s * x + c * z]; }, at = loc([tip[0] + 0.05, tip[1] + 0.02, tip[2] + 0.01]), rest: V3 = [-0.3, 1.12, 0.28], hand = mix3(rest, at, smooth(grab)), wood = clay("#A8703F", { rough: 0.6, coat: 0.2 });
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2} floor={false} ambient={0.78} shade={0.8} keyDir={[-3.4, 4.4, 5]}>
        <RBox at={[0, 1.8, -1.7]} size={[9, 5.6, 0.1]} r={0.01} mat={clay("#F3DDB8", { rough: 0.95 })} /><RBox at={[0, 0.42, -1.64]} size={[9, 0.95, 0.04]} r={0.01} mat={clay("#D9A877", { rough: 0.9 })} />
        <RBox at={[0, -0.06, 6.1]} size={[9, 0.1, 15.8]} r={0.01} mat={clay("#C08A5A", { rough: 0.8 })} />{Array.from({ length: 13 }, (_, i) => <RBox key={i} at={[(i - 6) * 0.34, -0.01, 4]} size={[0.326, 0.012, 11.6]} r={0.004} mat={clay(["#D2A06C", "#C9955F", "#DAAA78"][i % 3], { rough: 0.7, coat: 0.15 })} />)}
        <RBox at={[-0.1, 1.86, -1.6]} size={[3.0, 1.75, 0.06]} r={0.03} mat={clay("#A8703F", { rough: 0.7 })} /><RBox at={[-0.1, 1.86, -1.57]} size={[2.84, 1.6, 0.05]} r={0.01} mat={clay("#2F6B57", { rough: 0.95 })} /><mesh position={[0.02, 1.9, -1.54]} material={chalk()}><planeGeometry args={[2.56, 1.6]} /></mesh><RBox at={[-0.1, 1.0, -1.5]} size={[2.6, 0.05, 0.14]} r={0.015} mat={wood} /><RBox at={[-0.7, 1.05, -1.48]} size={[0.26, 0.08, 0.1]} r={0.02} mat={clay("#3E4868")} />{[0.1, 0.24, 0.35].map((x, i) => <RBox key={x} at={[x, 1.04, -1.47]} size={[0.1, 0.025, 0.025]} r={0.01} mat={clay(["#FFFFFF", "#FFD43B", "#F59DB8"][i])} />)}
        <RBox at={[0, 0.56, 0.05]} size={[2.3, 0.08, 0.86]} r={0.025} mat={clay("#C98B52", { rough: 0.55, coat: 0.25 })} /><RBox at={[0, 0.28, 0.36]} size={[2.1, 0.5, 0.05]} r={0.02} mat={clay("#B57740", { rough: 0.7 })} />
        {[["#D7263D", 0.34], ["#2F8FD6", 0.3], ["#FFC21A", 0.32]].map(([c, w], i) => <RBox key={i} at={[-0.82 + 0.01 * i, 0.625 + 0.055 * i, 0.1]} size={[w as number, 0.052, 0.24]} r={0.012} rot={[0, 0.2 - 0.12 * i, 0]} mat={clay(c as string)} />)}<Ball at={[-0.82, 0.83, 0.1]} r={[0.068, 0.062, 0.068]} mat={gloss("#D7263D")} /><Seg a={[-0.82, 0.88, 0.1]} b={[-0.805, 0.915, 0.1]} r={0.008} mat={clay("#6B4A2E")} />
        {/* the stand: its half ring holds the axis and leans with it */}
        <mesh position={[G[0], 0.63, 0]} material={wood} castShadow receiveShadow><cylinderGeometry args={[0.15, 0.2, 0.06, 40]} /></mesh><Seg a={[G[0], 0.64, 0]} b={[G[0], G[1] - R * 1.17, 0]} r={0.03} mat={metal("#C9A24B")} />
        <mesh position={G} rotation={[0, 0, -a - Math.PI / 2]} material={metal("#C9A24B")} castShadow><torusGeometry args={[R * 1.17, 0.017, 14, 60, Math.PI]} /></mesh>
        <Globe at={G} r={R} lean={a} spin={1.0 + 0.35 * t + 2.4 * smooth((t - T.n23 - 0.5) / 2.2)} rod />
        {/* the vertical, and the angle the axis has left it by */}
        {Array.from({ length: 9 }, (_, i) => { const y = G[1] + R * (1.06 + i * 0.115); return <Seg key={i} a={[G[0], y, 0]} b={[G[0], y + R * 0.06, 0]} r={0.007} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} />; })}
        {arc > 0.02 ? Array.from({ length: 12 }, (_, i) => <Seg key={i} a={top((TILT * arc * i) / 12, R * 1.62)} b={top((TILT * arc * (i + 1)) / 12, R * 1.62)} r={0.013} mat={clay("#F28A1C", { emissive: "#F28A1C", glow: 0.5 })} shadow={false} />) : null}
        <Seg a={tip} b={top(a, R * 1.72)} r={0.0075} mat={clay("#F28A1C", { emissive: "#F28A1C", glow: 0.5 * arc })} shadow={false} />
        <Man at={[HX, 0, HZ]} yaw={yaw} eyes={{ yaw: loose > 0.5 ? 0.12 : -0.4, pitch: loose > 0.5 ? 0 : 0.05 }} look={{ top: INKY.teal, hair: "#4A3428" }} pose={{ arms: [{ to: mix3(hand, [-0.33, 1.2, 0.3], loose), pole: [-0.6, -1, 0.2] }, { to: [0.27, 1.0, 0.1], pole: [1, -0.1, -0.5] }], side: 0.05 * k * (1 - loose), head: { yaw: -0.25 * (1 - loose), roll: 0.05 }, face: { smile: 0.8, brow: 0.3 * k, blush: 0.6 } }}
          hands={[{ i: 0, dir: loose > 0.5 ? [-0.7, 0.3, 0.5] : [-0.8, 0.35, 0.3], up: loose > 0.5 ? [0, -1, 0.3] : [0.3, 1, 0.2], pose: loose > 0.5 ? "flat" : "open" }, { i: 1, dir: [-0.8, -0.2, 0.6], up: [0.4, 1, 0], pose: "open" }]} />
      </Studio>
      <Tag x={m.x + 120} y={m.y - 104} on={pop(t, T.n23)} size={60} bg="#FFD9A8">մոտ 23,5°</Tag>
      <Tag x={540} y={236} on={pop(t, T.cause - 0.05) * (1 - ramp(t, T.n23 - 0.2, 0.2))} size={64} bg="#FFD43B">թեքությունը</Tag>
    </>
  );
};
// the Earth goes once round; where it has been, a small Earth stays: every axis points the same way
const Lap: React.FC<ShotP> = ({ t, T }) => {
  const s = T.year - 0.3, u = smooth((t - s) / (T.june - T.year - 0.35)), an = Math.PI + Math.PI * 2 * u, q = 0.94, P = (b: number): V3 => [RO * Math.cos(b), 0, -RO * Math.sin(b) * q], at = P(an);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 3.4, yaw: 0.16, pitch: 0.4, fov: 34 }, { at: s, dur: 3.6, c: [0, 0.02, 0], h: 3.02, yaw: -0.1, pitch: 0.6 }]), beat = bump(t, T.same - 0.05, 0.6);
  return (
    <>
      <Space view={cam} t={t} base={[0, 0.4]} sun={[0, 0.1, 0]} sunK={3.3} amb={0.34} front={0.35}>
        <Orbit /><SunC r={0.31} t={t} view={cam} look={[Math.cos(an), Math.sin(an) * 0.4]} space />
        {Array.from({ length: 8 }, (_, i) => { const b = Math.PI + (i / 8) * Math.PI * 2, on = i === 0 ? 1 : smooth((an - b) / 0.35), p = P(b); return on > 0.02 && Math.hypot(p[0] - at[0], p[2] - at[2]) > 0.12 ? <group key={i} scale={1}>
          <group position={p} rotation={[0, 0, -TILT]} scale={on * (1 + 0.16 * beat)}><Seg a={[0, -0.3, 0]} b={[0, 0.34, 0]} r={0.0135} mat={clay("#FFD9A8", { emissive: "#F28A1C", glow: 0.7 })} shadow={false} /><mesh position={[0, 0.39, 0]} material={clay("#FFD9A8", { emissive: "#F28A1C", glow: 0.7 })}><coneGeometry args={[0.038, 0.09, 16]} /></mesh></group><Globe at={p} r={0.15 * on} lean={TILT} spin={i} /></group> : null; })}
        <Earth at={at} r={0.23} lean={TILT} spin={t * 2.2} rod sun={[-at[0], -at[1], -at[2]]} />
      </Space>
      <Tag x={540} y={236} on={pop(t, T.same - 0.1)} size={56} bg="#FFD9A8">միշտ նույն կողմ</Tag>
    </>
  );
};
// noon in Yerevan on the globe itself: the hero stands on the city's real place, on the noon meridian; his own horizon decides how high the Sun is
const NR = 0.66, NS = 0.37, noonSpin = (dec: boolean) => (dec ? Math.PI : 0) - YER[1] * RAD;
const NoonHero: React.FC<{ dec?: boolean; t: number }> = ({ dec, t }) => (<>
  {dec ? null : <Planted lat={YER[0]} lon={YER[1]} s={NS / NR}><Pup at={[-0.42, -0.07, -0.72]} yaw={-Math.PI / 2 - 0.35} t={t} pant={1} s={1.05} sit up={0.2} /></Planted>}
  <Planted lat={YER[0]} lon={YER[1]} s={NS / NR} yaw={dec ? 0.85 : -0.85}>
    <Man at={[0, -0.02, 0]} dec={dec} shades={dec ? undefined : "up"} pose={{ arms: dec ? [{ to: [-0.2, 1.62, 0.24], pole: [-1, -0.2, 0.2] }, { to: [-0.06, 1.05, 0.23], pole: [1, -0.6, 0.2] }] : [{ to: [-0.13, 1.72, 0.27], pole: [-1, -0.3, 0.2] }, { to: [0.27, 1.0, 0.1], pole: [1, -0.1, -0.5] }], head: { pitch: dec ? -0.1 : -0.35, yaw: 0 }, face: { smile: dec ? -0.3 : 0.9, worry: dec ? 0.5 : 0, blush: 1 } }}
      hands={dec ? [{ i: 0, dir: [0.5, 0.8, 0.1], up: [-0.5, 0.2, -0.8], pose: "flat" }, HUGH[1]] : [{ i: 0, dir: [0.85, 0.25, 0.15], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.8, -0.2, 0.6], up: [0.4, 1, 0], pose: "open" }]} />
    {dec ? <group position={[-0.1, -0.05, -0.75]} rotation={[-0.18, -0.6, 0]}><Snowman s={0.8} /></group> : null}
  </Planted>
</>);
const domeMat = (c: string, k: number) => { const m = once(`se-dome${c}`, () => new THREE.ShaderMaterial({ uniforms: { c: { value: raw(c) }, k: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vN = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); vV = -m.xyz; gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float d = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(c, k * (0.2 + 0.8 * pow(1.0 - d, 1.7))); }" })); m.uniforms.k.value = k; return m; };
const Noon: React.FC<ShotP & { dec?: boolean }> = ({ t, T, dec = false }) => {
  const s = dec ? 1 : -1, E: V3 = [s * (dec ? 0.5 : 0.62), -0.1, 0], S: V3 = [-s * (dec ? 1.32 : 1.42), dec ? 0.1 : 0.02, -0.25], t0 = dec ? T.dec - 0.15 : T.june - 0.2, half = pop(t, (dec ? T.south : T.north) - 0.1), sun: V3 = [-s, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [0, 0.02, 0], h: 3.2, yaw: s * 0.12, pitch: 0.1, fov: 30 }, { at: t0, dur: dec ? 1.9 : 3.4, c: [s * 0.1, 0.0, 0], h: 2.72, yaw: -s * 0.03, pitch: 0.06 }]);
  return (
    <>
      <Space view={cam} t={t} base={[0, 0.08]} sun={[S[0], S[1], 0.6]} sunK={3} amb={0.5} front={0.8} keyDir={[-s * 5, 2.5, 6]}>
        <SunC at={S} r={0.39} t={t} view={cam} look={[s, dec ? 0.35 : 0.1]} smile={0.9} space />
        <Earth at={E} r={NR} lean={TILT} spin={noonSpin(dec)} rod sun={sun} ink={dec ? { north: "#F2F7FD", edge: "#93A8BE" } : undefined}><NoonHero dec={dec} t={t} /></Earth>
        {/* the half that leans to the Sun */}
        {half > 0.02 ? <group position={E} rotation={[0, 0, -TILT]} scale={NR}><mesh rotation={[dec ? Math.PI : 0, 0, 0]} scale={1.055} material={domeMat(dec ? "#4FB6FF" : "#FF4C95", Math.min(1, half))}><sphereGeometry args={[1, 56, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })}><torusGeometry args={[1.06, 0.012, 10, 90]} /></mesh></group> : null}
        {/* sunlight comes in level, the same way in both months */}
        {Array.from({ length: 7 }, (_, i) => { const y = E[1] + (i - 3) * 0.19, u = (((t * 0.75 + i * 0.37) % 1) + 1) % 1, e = E[0] - s * Math.sqrt(Math.max(0, 1.02 - ((i - 3) * 0.19 / NR) ** 2)) * NR, x = (k: number) => lerp(S[0] + s * 0.62, e, k), k0 = u * 1.15 - 0.15; return u > 0.98 ? null : <Seg key={i} a={[x(clamp01(k0)), y, 0.12]} b={[x(clamp01(k0 + 0.16)), y, 0.12]} r={0.0105} mat={clay(LIGHT, { emissive: LIGHT, glow: 1 })} shadow={false} />; })}
      </Space>
      <Tag x={540} y={236} on={pop(t, dec ? T.dec - 0.02 : T.june)} size={64} bg={dec ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{dec ? "դեկտեմբեր" : "հունիս"}</Tag>
      <Tag x={540} y={1052} on={half} size={50} bg={dec ? "#BFE0F7" : "#F9C6DA"}>{dec ? "հարավը՝ դեպի Արև" : "հյուսիսը՝ դեպի Արև"}</Tag>
    </>
  );
};
const NoonDec: React.FC<ShotP> = (p) => <Noon {...p} dec />;
// into Yerevan: the world turns by 73.26 degrees until the hero stands upright, and the Sun is where the next picture has it
const HR = 2.3, HH = 3.5, HC: V3 = [0.5, 1.3, 0]; // the ground scene after it: how far its Sun hangs, its camera
const Turn: React.FC<ShotP> = ({ t, T }) => {
  const s = T.yer.start, k = smooth((t - s - 0.25) / 1.75), fi = EJ * k, h = lerp(2.72, HH * NS, k), z = h / HH, D = lerp(1.5, HR * NS, k), R = 1.028 * NR - 0.02 * NS, up = 90 * RAD - EJ, S: V3 = [D * Math.cos(fi), D * Math.sin(fi), 0];
  const cam = shotAt(0, [{ at: 0, c: mix3([0.0, -0.1, 0], [HC[0] * NS, HC[1] * NS, 0], k), h, yaw: lerp(0, -0.12, k), pitch: 0.05, fov: 30 }]);
  return (
    <Space view={cam} t={t} base={[0, 0.05]} sun={[S[0], S[1], 0.5]} sunK={3} amb={0.5} front={0.8} keyDir={[4, 4, 6]}>
      <SunC at={[S[0], S[1], -0.05]} r={lerp(0.39, 0.25 * NS, k)} t={t} view={cam} look={[-0.7, -0.5 - 0.4 * k]} smile={0.9} space />
      <group rotation={[0, 0, fi]}><Earth at={[-R * Math.cos(up), -R * Math.sin(up), 0]} r={NR} lean={TILT} spin={noonSpin(false)} sun={[Math.cos(fi), Math.sin(fi), 0]} near={[1, 0, 0]} rod><NoonHero t={t} /></Earth></group>
      {/* a ray of the Sun, and his horizon */}
      {Array.from({ length: 9 }, (_, i) => { const u = (((i / 9 + t * 0.35) % 1) + 1) % 1, d = lerp(D - lerp(0.62, 0.16, k), 0.66, u), w = 0.045 * z * 2; return d > 0.67 ? <Seg key={i} a={[Math.cos(fi) * d, Math.sin(fi) * d, 0]} b={[Math.cos(fi) * (d + w), Math.sin(fi) * (d + w), 0]} r={0.007 * z * 1.6} mat={clay(LIGHT, { emissive: LIGHT, glow: 1 })} shadow={false} /> : null; })}
    </Space>
  );
};

// ================================================================ Yerevan: one square, June and December. The Sun is to the right (south), the shadows fall to the left
const sunAt = (e: number, r: number, y = 0): V3 => [r * Math.cos(e), y + r * Math.sin(e), 0];
const keyOf = (e: number): V3 => [9 * Math.cos(e), 9 * Math.sin(e), 0.0001];
const DAYLIGHT = { ambient: 0.55, shade: 0.9 };
const GOLD = { j: "#FFF1D2", d: "#FFDDB4" };
type Tone = "j" | "d" | "dusk";
const PAVE: Record<Tone, string[]> = { j: ["#CDB48B", "#C2A67B", "#D3B890", "#C9A488", "#BFA57C"], d: ["#C9D5E6", "#BECCE0", "#D2DCEA", "#C4D0E3"], dusk: ["#8797B8", "#7C8CAE", "#8F9EBD", "#8292B3"] };
const UNDER: Record<Tone, string> = { j: "#B39A72", d: "#B4C3DA", dusk: "#6F7FA3" };
const paveGeo = (c: Tone) => build(`se-pave${c}`, () => Array.from({ length: 13 * 9 }, (_, i): Part => { const x = (i % 13) - 6.5, z = Math.floor(i / 13) - 5; return { g: BX(0.976, 0.08, 0.976, 0.014), c: PAVE[c][Math.floor(random(`pv${i}`) * PAVE[c].length)], at: [x, -0.04, z] }; }));
const bareGeo = () => build("se-bare", () => [stick([0, 0, 0], [0, 2.4, 0], 0.11, 0.05, "#7A5B4B"), ...Array.from({ length: 11 }, (_, i) => { const b = branch(0, 0, 1, i); return stick(b.a, b.b, 0.048, 0.016, "#7A5B4B"); })]);
const bareSnow = () => build("se-baresnow", () => Array.from({ length: 11 }, (_, i) => { const b = branch(0, 0, 1, i); return stick([b.a[0], b.a[1] + 0.05, b.a[2]], [b.b[0], b.b[1] + 0.05, b.b[2]], 0.055, 0.034, SNOW); }));
const APR: V3[] = [[0.3, 2.42, 0.42], [-0.42, 2.1, 0.5], [0.72, 1.86, 0.48], [0.12, 1.5, 0.86], [-0.72, 1.56, 0.36], [0.5, 1.36, 0.62], [-0.25, 1.86, 0.82], [0.96, 1.6, 0.2], [-0.12, 2.86, 0.38], [-0.9, 1.86, 0.12], [0.3, 1.98, 0.76]];
// an apricot tree: green with fruit in June, bare under snow in December
const Tree: React.FC<{ at: V3; s?: number; dec?: boolean; fruit?: boolean; yaw?: number; c?: string }> = ({ at, s = 1, dec, fruit = true, yaw = 0, c = "#6FAE4E" }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>{dec ? <><Built g={bareGeo()} /><Built g={bareSnow()} mat={painted(0.95)} /><Ball at={[0, 0.02, 0]} r={[0.42, 0.09, 0.36]} mat={clay("#E6EDF6", { rough: 0.95 })} /></>
    : <><mesh geometry={trunk()} material={clay("#8A5F3F", { rough: 0.9 })} castShadow receiveShadow /><mesh geometry={crown()} material={clay(c, { rough: 0.9, env: 0.4 })} castShadow receiveShadow />{fruit ? <Swarm pts={APR.map((p) => ({ p, r: 0.075 }))} mat={gloss("#F59A2C")} /> : null}</>}</group>
);
const Houses: React.FC<{ at: V3; yaw?: number; s?: number; snow?: boolean; lit?: number }> = ({ at, yaw = 0, s = 1, snow, lit = 0.2 }) => { const g = r10(lit); return (
  <group position={at} rotation={[0, yaw, 0]} scale={s}><Built g={housesGeo()} /><Built g={glassGeo(true)} mat={painted(0.2, { tint: hexMix("#9FC2D6", "#FFC46B", g), emissive: "#FFB84D", glow: g * 1.1, env: 0.9 })} shadow={false} /><Built g={glassGeo(false)} mat={painted(0.15, { tint: hexMix("#A9C9DA", "#39466E", g), env: 1 })} shadow={false} />{snow ? <Built g={capsGeo()} gone={0} mat={capMat(0, 0)} /> : null}</group>); };
// the drinking fountain of Yerevan's streets
const fountGeo = () => build("se-fount", () => [{ g: BX(0.52, 0.1, 0.52, 0.03), c: "#A98578", at: [0, 0.05, 0] }, { g: BX(0.3, 0.78, 0.3, 0.05), c: "#D59A86", at: [0, 0.46, 0] }, { g: BX(0.36, 0.05, 0.36, 0.02), c: "#EBC3B0", at: [0, 0.84, 0] }, { g: CY(0.17, 0.1, 28, 0.23), c: "#D59A86", at: [0, 0.91, 0] }, { g: CY(0.2, 0.012, 28), c: "#8C6A5E", at: [0, 0.957, 0] }, { g: CY(0.022, 0.08, 12), c: "#C9CED6", at: [0, 0.99, 0] }]);
const Fountain: React.FC<{ at: V3; dec?: boolean; t: number; s?: number }> = ({ at, dec, t, s = 1 }) => (
  <group position={at} scale={s}><Built g={fountGeo()} mat={painted(0.7)} />{dec ? <><Ball at={[0, 0.98, 0]} r={[0.23, 0.07, 0.23]} mat={clay("#F3F7FB", { rough: 0.95 })} />{[-0.17, -0.06, 0.07, 0.16].map((x, i) => <mesh key={x} position={[x, 0.8 - 0.03 * (i % 2), 0.19]} rotation={[Math.PI, 0, 0]} material={clay("#CFE8F8", { rough: 0.05, coat: 1, opacity: 0.8 })}><coneGeometry args={[0.02, 0.15 + 0.06 * (i % 2), 10]} /></mesh>)}</>
    : <Swarm max={26} shadow={false} mat={clay("#8FD3F7", { rough: 0.05, coat: 1, env: 1.6 })} pts={Array.from({ length: 26 }, (_, i) => { const u = (((i / 26 + t * 1.7) % 1) + 1) % 1; return { p: [0.15 * u, 1.02 + 0.62 * u - 0.68 * u * u, 0.02 * Math.sin(i)] as V3, r: 0.02 }; })} />}</group>
);
type SquareP = { c: Tone; t: number; far?: number; tree?: boolean; fount?: boolean; town?: boolean; hills?: boolean; x?: number; dec?: boolean; children?: React.ReactNode };
const Square: React.FC<SquareP> = ({ c, t, far = 11, tree = true, fount = true, town = true, hills = true, x = -7.0, dec: d = c !== "j", children }) => (
  <group>
    <Sky c={c === "j" ? ["#FFF6DC", "#BCE2F6", "#6DB7EA"] : c === "d" ? ["#FFE3CB", "#DCDCF0", "#A8BFE6"] : ["#8E8FC0", "#5D69A8", "#3B4685"]} />
    {hills ? <><Ararat at={[0.6, -2.9, -46]} s={0.15} /><Ball at={[7, -5.35, -26]} r={[13, 4.9, 4]} mat={clay(c === "j" ? "#A9C96B" : c === "d" ? "#E3EAF5" : "#6474A2", { rough: 1 })} shadow={false} /><Ball at={[-6, -5.2, -30]} r={[14, 5.0, 4]} mat={clay(c === "j" ? "#94BC62" : c === "d" ? "#D3DEEE" : "#586897", { rough: 1 })} shadow={false} /></> : null}
    <RBox at={[0, -0.17, 12 - (12 + far) / 2]} size={[70, 0.2, 12 + far]} r={0.02} mat={clay(UNDER[c], { rough: 0.95 })} /><Built g={paveGeo(c)} mat={painted(0.92, { env: 0.35 })} shadow={false} />
    {town ? <Houses at={[x, 0, -7]} s={0.5} snow={d} lit={c === "dusk" ? 0.9 : 0.15} /> : null}
    {tree ? <><Tree at={[-1.75, 0, -1.9]} dec={d} s={0.95} yaw={0.4} /><Tree at={[4.3, 0, -8.4]} dec={d} s={1.05} fruit={false} c="#8DBB55" /><Tree at={[-4.6, 0, -5.6]} dec={d} s={1.0} fruit={false} c="#5C9C5A" /></> : null}
    {fount ? <Fountain at={[-0.98, 0, -1.15]} dec={d} t={t} /> : null}
    {d && c === "d" ? [[-2.6, -1.0, 0.9], [2.9, -3.6, 1.3], [-0.2, -4.2, 1.1], [4.2, 0.4, 0.8]].map(([a, b, r], i) => <Ball key={i} at={[a, -0.02, b]} r={[0.62 * r, 0.16 * r, 0.4 * r]} mat={clay("#E9EFF8", { rough: 0.95 })} />) : null}{children}
  </group>
);
const Heights: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.yd + 0.15) / 1.35), e = lerp(EJ, ED, k), dec = k > 0.12, R = HR, n = Math.round((dec ? ED : EJ) / RAD), col = dec ? DEC : JUNE;
  const cam = shotAt(t, [{ at: 0, c: HC, h: HH, yaw: -0.12, pitch: 0.05 }, { at: T.yj - 0.15, dur: 4.2, c: [0.56, 1.28, 0], h: 3.3, yaw: 0.05, pitch: 0.05 }, { at: T.yd, dur: 3, c: [0.52, 1.22, 0], h: 3.3, yaw: -0.05, pitch: 0.05 }]);
  const pose: ToyPose = { arms: [dec ? { to: [-0.02, 1.13, 0.22], pole: [-1, -0.6, 0.2] } : { to: [-0.27, 1.0, 0.1], pole: [-1, -0.1, -0.5] }, { to: [0.13, 1.72, 0.27], pole: [1, -0.3, 0.2] }], lean: dec ? 0.05 : -0.04, head: { pitch: -0.5 * Math.sin(e) + 0.05, yaw: -0.1 }, face: { smile: dec ? -0.3 : 0.9, worry: dec ? 0.5 : 0, blush: dec ? 1 : 0.6, sweat: dec ? 0 : (t * 0.7) % 1 } };
  const arcP = (a: number, r: number): V3 => [r * Math.cos(a), r * Math.sin(a) + 0.02, -0.12], lb = screenOf(arcP(e * (dec ? 0.5 : 0.42), dec ? 1.42 : 1.3), cam), show = smooth((t - T.n73 + 0.9) / 0.8), sw = T.yd + 0.137 - t;
  return (
    <>
      <Studio view={cam} at={[0.4, 0.6, 0]} area={4} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={dec ? 4.2 : 3.2} keyColor={dec ? GOLD.d : GOLD.j}>
        <Square c={dec ? "d" : "j"} t={t} />
        <Man at={[0 + (dec ? 0.005 * Math.sin(t * 42) : 0), 0, 0]} yaw={Math.PI / 2 - 0.62} dec={dec} pose={pose} eyes={{ yaw: 0.1, pitch: dec ? 0.1 : 0.36, open: 0.8 }} hands={[dec ? { i: 0, dir: [1, 0.1, 0.1], up: [0, 0.3, 1], pose: "flat" } : { i: 0, dir: [0.8, -0.2, 0.6], up: [-0.4, 1, 0], pose: "open" }, { i: 1, dir: [-0.85, 0.3, 0.1], up: [0, 1, 0.3], pose: "flat" }]} />
        <Pup at={[-0.72, 0, 0.42]} yaw={-0.35} t={t} dec={dec} pant={dec ? 0 : 1} sit up={dec ? 0.1 : 0.2} s={1.05} />
        <SunC at={sunAt(e, R)} r={0.25} t={t} view={cam} look={[-0.9, -0.55]} smile={0.9} glow={0.9} />
        <Seg a={[0.12, 0.03, -0.12]} b={[R + 0.35, 0.03, -0.12]} r={0.012 * show + 0.0001} mat={clay(dec ? "#6F7FA3" : "#8A7350")} shadow={false} />{show > 0.02 ? <Seg a={[0.05, 0.05, -0.12]} b={mix3([0.05, 0.05, -0.12], [sunAt(e, R - 0.44)[0], sunAt(e, R - 0.44)[1], -0.12], show)} r={0.013} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.9 })} shadow={false} /> : null}
        {show > 0.3 ? Array.from({ length: 22 }, (_, i) => <Seg key={i} a={arcP((e * i) / 22, 1.02)} b={arcP((e * (i + 1)) / 22, 1.02)} r={0.024} mat={clay(col, { emissive: col, glow: 0.45 })} shadow={false} />) : null}
        {/* where the June Sun stood */}
        {k > 0.3 ? <group position={sunAt(EJ, R)}><mesh material={clay(JUNE, { emissive: JUNE, glow: 0.3 })}><torusGeometry args={[0.25, 0.012, 10, 60]} /></mesh></group> : null}
        {dec ? <><Flakes t={t} box={[[-2.6, 0, -2], [3.4, 4.4, 1.6]]} n={110} r={0.02} /><Breath t={t} at={[0.12, 1.49, 0.12]} d={[0.42, 0, 0.1]} /></> : null}
      </Studio>
      <Tag x={lb.x + 50} y={lb.y} on={dec ? pop(t, T.n26 - 0.12) : pop(t, T.n73 - 0.3)} size={76} bg={dec ? "#BFE0F7" : "#F9C6DA"}>{n}°</Tag>
      <Tag x={540} y={236} on={pop(t, T.yj)} size={56} bg={col} ink="#FFFFFF" line="#FFFFFF">{dec ? "դեկտեմբեր, կեսօր" : "հունիս, կեսօր"}</Tag>
      <Puffed k={sw} />
    </>
  );
};
// the change of season: a breath of white over the picture
const Puffed: React.FC<{ k: number; w?: number; m?: number }> = ({ k, w = 0.2, m = 0.94 }) => { const o = 1 - Math.min(1, Math.abs(k) / w); return o <= 0.01 ? null : <div style={{ position: "absolute", inset: 0, background: "#F4F8FF", opacity: m * smooth(o) }} />; };

// ================================================================ the same bundle of light on more ground: 14 x 7 drops, each lands where its ray meets the ground
const NX = 14, NZ = 7, beamMat = () => once("se-beam", () => new THREE.MeshBasicMaterial({ color: "#FFD65C", transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
const Sunflower: React.FC<{ at: V3; e: number; t: number; mood: number }> = ({ at, e, t, mood }) => { const g = clay("#4E9A4A", { rough: 0.7 }), a = 0.04 * Math.sin(t * 2.2); return (
  <group position={at}><mesh position={[0, 0.13, 0]} material={clay("#D2693C", { rough: 0.75 })} castShadow receiveShadow><cylinderGeometry args={[0.16, 0.115, 0.26, 32]} /></mesh><mesh position={[0, 0.265, 0]} material={clay("#DE7A4A", { rough: 0.75 })} castShadow><cylinderGeometry args={[0.18, 0.18, 0.05, 32]} /></mesh>
    <Seg a={[0, 0.27, 0]} b={[0.02, 0.72, 0]} r={0.022} mat={g} />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.12, 0.45 + 0.05 * s, 0.03]} r={[0.12, 0.018, 0.055]} rot={[0.3, 0, s * (0.35 + 0.1 * mood)]} mat={g} />)}
    {/* the flower looks at the Sun: up in June, low in December */}
    <group position={[0.02, 0.76, 0.02]} rotation={[0, 0.72, 0]}><group rotation={[0, 0, a]}><group rotation={[-e * 0.72, 0.4, 0]}>
      {Array.from({ length: 13 }, (_, i) => { const b = (i / 13) * Math.PI * 2; return <Ball key={i} at={[Math.cos(b) * 0.19, Math.sin(b) * 0.19, 0]} r={[0.088, 0.045, 0.018]} rot={[0, 0, b]} mat={clay(i % 2 ? "#FFC21A" : "#FFD43B", { rough: 0.6 })} />; })}
      <Ball at={[0, 0, 0.01]} r={[0.135, 0.135, 0.06]} mat={clay("#7A4B2A", { rough: 0.9 })} />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.048, 0.028, 0.062]} r={[0.018, 0.026, 0.012]} mat={gloss("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />)}<mesh position={[0, -0.035, 0.068]} scale={0.2} geometry={smileGeo(r10(lerp(-0.4, 1, mood)))} material={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} />
    </group></group></group></group>); };
const LitSquare: React.FC<{ z: number; c: string; k: number; june?: boolean }> = ({ z, c, k, june }) => k <= 0.02 ? null : <group position={[0, 0.045, z]} scale={[k, 1, k]}>{[-0.5, 0.5].map((x) => <React.Fragment key={x}><RBox at={[x, 0, 0]} size={[0.045, 0.045, 1.045]} r={0.012} mat={clay(c, { emissive: c, glow: 0.35 })} /><RBox at={[0, 0, x]} size={[1.045, 0.045, 0.045]} r={0.012} mat={clay(c, { emissive: c, glow: 0.35 })} /></React.Fragment>)}
  {june ? <><RBox at={[0, -0.036, 0]} size={[1, 0.016, 1]} r={0.004} mat={clay("#FFC21A", { emissive: LIGHT, glow: 0.35, rough: 0.8 })} shadow={false} /><Copies geo={dropGeo()} shadow={false} mat={dropMat()} items={Array.from({ length: NX * NZ }, (_, n) => ({ p: [((n % NX) + 0.5 - NX / 2) / NX / Math.sin(EJ), -0.015, ((Math.floor(n / NX) + 0.5) / NZ - 0.5) * 0.98] as V3, s: [0.026, 0.014, 0.026] as V3 }))} /></> : null}</group>;
const dropGeo = () => once("se-drop", () => new THREE.SphereGeometry(1, 12, 8)), dropMat = () => clay("#FFF09A", { emissive: "#FFDF45", glow: 1.15 });
const Spread: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.spread.start, k = t < T.beam - 0.1 ? 1 : t < T.wide - 0.15 ? 1 - smooth((t - T.beam + 0.1) / 0.55) : smooth((t - T.wide + 0.15) / 1.05), e = lerp(EJ, ED, k), foot = 1 / Math.sin(e), dim = Math.sin(e) / Math.sin(EJ), grow = smooth((t - s0 - 0.05) / 0.95), one = pop(t, T.each - 0.05), two = pop(t, T.each + 0.75), q = smooth((t - T.each + 0.4) / 0.6), seen = 1 - ramp(t, T.each - 0.5, 0.2), SR = 3.05, sn = Math.sin(e), cs = Math.cos(e);
  const cam = shotAt(t, [{ at: 0, c: [0.62, 1.12, 0], h: 4.2, yaw: -0.2, pitch: 0.12 }, { at: s0, dur: 2.4, c: [0.55, 1.08, 0], h: 3.8, yaw: -0.05, pitch: 0.2 }, { at: T.beam - 0.2, dur: 2.4, c: [0.42, 0.86, 0], h: 3.3, yaw: 0.05, pitch: 0.3 }, { at: T.each - 0.5, dur: 1.5, c: [-0.12, 0.3, 0.42], h: 3.2, yaw: -0.1, pitch: 0.72 }, { at: T.less - 0.2, dur: 3, c: [-0.08, 0.37, 0.46], h: 2.88, yaw: 0.03, pitch: 0.76 }]);
  const f0 = screenOf([-foot / 2, 0.02, 0.6], cam), f1 = screenOf([foot / 2, 0.02, 0.6], cam), hot = `#${new THREE.Color("#C9A353").lerp(new THREE.Color("#FFC21A"), Math.round(clamp01((dim - 0.45) / 0.55) * 12) / 12).getHexString()}`;
  const drop = (i: number, j: number): V3 => [((i + 0.5) / NX - 0.5) / sn, 0.03, ((j + 0.5) / NZ - 0.5) * 0.98], warm = dim > 0.75, flip = [T.beam + 0.145 - t, T.wide + 0.434 - t].sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  const w0 = screenOf([cs * 1.55 - sn * 0.5, sn * 1.55 + cs * 0.5, 0.5], cam), w1 = screenOf([cs * 1.55 + sn * 0.5, sn * 1.55 - cs * 0.5, 0.5], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={3.4} floor={false} keyDir={keyOf(e)} ambient={0.62} shade={0.9} keyColor="#FFE2A6" light={1.7}>
        <Square c="dusk" t={t} fount={false} dec={!warm} />
        <SunC at={[SR * cs, SR * sn, 0.56]} r={0.5} t={t} view={cam} look={[-0.9, -0.6]} smile={0.9} />
        <mesh position={[SR * (1 - grow / 2) * cs, SR * (1 - grow / 2) * sn, 0]} rotation={[0, 0, e]} scale={[Math.max(0.001, grow), 1, 1]} material={beamMat()} renderOrder={4}><boxGeometry args={[SR, 1, 0.98]} /></mesh>
        {grow > 0.97 ? <RBox at={[0, 0.006, 0]} size={[foot, 0.016, 1]} r={0.004} mat={clay(hot, { emissive: LIGHT, glow: Math.round(dim * 6) / 20, rough: 0.8 })} shadow={false} /> : null}
        <Copies geo={dropGeo()} shadow={false} mat={dropMat()} items={Array.from({ length: NX * NZ * 2 }, (_, q) => { const n = q % (NX * NZ), i = n % NX, j = Math.floor(n / NX), p = drop(i, j), z = smooth((t - s0 - 0.95 - 0.5 * random(`dl${n}`)) / 0.2); if (q < NX * NZ) return { p, s: [0.026 * z, 0.014 * z, 0.026 * z] as V3 }; const u = (((random(`dr${n}`) + t * 0.62) % 1) + 1) % 1, d = (SR - 0.45) * (1 - u); return { p: [p[0] + d * cs, p[1] + d * sn, p[2]] as V3, s: d > SR * (1 - grow) ? 0.021 : 0 }; })} />
        <Sunflower at={[-0.08, 0, -0.8]} e={e} t={t} mood={clamp01((dim - 0.46) / 0.54)} />
        <Man at={mix3([-1.12, 0, -1.02], [-0.98, 0, -0.86], q)} yaw={lerp(0.62, 0.55, q)} dec={!warm} pose={warm ? { arms: [{ to: [-0.2, 1.05, 0.34], pole: [-1, -0.5, 0] }, { to: [0.36, 1.06, 0.34], pole: [1, -0.6, 0] }], face: { smile: 1, blush: 0.8 }, head: { pitch: 0.18 } } : { hip: -0.42 * q, feet: [{ p: mix3([-0.1, 0, 0], [-0.13, 0, 0.1], q) }, { p: mix3([0.1, 0, 0], [0.15, 0, 0.18], q) }], lean: lerp(0.06, 0.25, q), arms: [{ to: mix3([0.06, 1.13, 0.2], [-0.1, 0.62, 0.42], q), pole: mix3([-1, -0.6, 0.2], [-1, -0.2, 0], q) }, { to: mix3([-0.06, 1.05, 0.23], [0.2, 0.6, 0.44], q), pole: mix3([1, -0.6, 0.2], [1, -0.2, 0], q) }], face: { smile: -0.4, worry: 0.7, blush: 1 }, head: { pitch: lerp(0.18, -0.3, q) } }} eyes={{ yaw: 0.25, pitch: -0.4 }} hands={warm || q > 0.35 ? [{ i: 0, dir: [0.35, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [0.3, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }] : HUGH} />
        {/* one square metre of December, and the same square as it was in June: 6 rows of drops against 14 */}
        <LitSquare z={0} c={DEC} k={Math.min(1.04, one)} /><LitSquare z={1.24} c={JUNE} k={Math.min(1.04, two)} june />
      </Studio>
      {seen <= 0.01 ? null : <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: seen * smooth((t - s0 - 0.9) / 0.3) }}><path d={`M ${f0.x} ${f0.y + 26} L ${f1.x} ${f1.y + 26} M ${f0.x} ${f0.y + 8} L ${f0.x} ${f0.y + 44} M ${f1.x} ${f1.y + 8} L ${f1.x} ${f1.y + 44}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" fill="none" /><path d={`M ${w0.x} ${w0.y} L ${w1.x} ${w1.y}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 18" fill="none" /></svg>}
      <Tag x={(f0.x + f1.x) / 2} y={Math.max(f0.y, f1.y) + 88} on={seen * pop(t, s0 + 0.9)} size={54}>{foot.toFixed(2).replace(".", ",")} մ</Tag>
      <Tag x={(w0.x + w1.x) / 2} y={(w0.y + w1.y) / 2} on={seen * pop(t, s0 + 0.9)} size={40} bg="#FFE9A8">1 մ</Tag>
      <Tag p={[0.98, 0.04, 0]} view={cam} on={one} size={40} bg={DEC} ink="#FFFFFF" line="#FFFFFF">դեկտեմբեր</Tag><Tag p={[0.88, 0.04, 1.24]} view={cam} on={two} size={40} bg={JUNE} ink="#FFFFFF" line="#FFFFFF">հունիս</Tag>
      <Tag x={540} y={236} on={pop(t, T.twice) * (1 - ramp(t, T.each - 0.1, 0.2))} size={62} bg="#FFD43B">մակերեսը՝ × 2,2</Tag>
      <Tag x={540} y={236} on={pop(t, T.less - 0.05)} size={56} bg="#FFE9A8">1 մ²-ին՝ կեսից քիչ լույս</Tag>
      <Puffed k={flip} w={0.12} m={0.7} />
    </>
  );
};
const Stick: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.sdec + 0.15) / 1.05), e = lerp(EJ, ED, k), L = 1 / Math.tan(e), dec = k > 0.12, sw = T.sdec + 0.072 - t;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.86, 0], h: 2.9, yaw: 0.16, pitch: 0.3 }, { at: T.shadow - 0.1, dur: 3.4, c: [0.06, 0.7, 0], h: 2.35, yaw: -0.04, pitch: 0.38 }, { at: T.sdec - 0.1, dur: 1.4, c: [-0.62, 0.72, 0], h: 3.0, yaw: 0.02, pitch: 0.38 }, { at: T.s2 + 0.4, dur: 3, c: [-0.66, 0.7, 0], h: 2.86, yaw: -0.05, pitch: 0.38 }]);
  const a = screenOf([0, 0.02, 0.2], cam), b = screenOf([-L, 0.02, 0.2], cam);
  return (
    <>
      <Studio view={cam} at={[-0.5, 0.4, 0]} area={2.7} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={dec ? 4.6 : 3.1} keyColor={dec ? GOLD.d : GOLD.j}>
        <Square c={dec ? "d" : "j"} t={t} fount={false} x={-5.2} />
        <Seg a={[0, 0, 0]} b={[0, 0.96, 0]} r={0.042} mat={clay("#D7263D")} />{[0.2, 0.4, 0.6, 0.8].map((y) => <mesh key={y} position={[0, y, 0]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.0435, 0.0435, 0.1, 28]} /></mesh>)}
        <RBox at={[-L / 2, 0.008, 0]} size={[L, 0.006, 0.084]} r={0.002} mat={clay(dec ? "#6E7F9E" : "#6E5A3C", { rough: 0.95, env: 0.2 })} shadow={false} />
        <Seg a={[1.7 * Math.cos(e), 1.7 * Math.sin(e) + 0.985, 0]} b={[-L, 0.02, 0]} r={0.0085} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.9 })} shadow={false} />
        {dec ? <><Man at={[0.5, 0, -0.42]} yaw={-0.75} dec pose={{ arms: [{ to: [-0.33, 1.02, 0.3], pole: [-1, -0.6, 0] }, { to: [-0.06, 1.05, 0.23], pole: [1, -0.6, 0.2] }], lean: 0.06, head: { pitch: -0.06, yaw: -0.05 }, face: { smile: 0.1, open: 0.8 * bump(t, T.s2 - 0.1, 1.6), brow: 0.7, blush: 1 } }} eyes={{ yaw: -0.25, pitch: -0.38 }} hands={[{ i: 0, dir: [-0.6, -0.35, 0.7], up: [0, 1, 0.4], pose: "flat" }, HUGH[1]]} />
            <Pup at={[-1.75, 0, -0.42]} yaw={-0.3} t={t} dec s={1.05} sit up={0.1} /><Flakes t={t} box={[[-2.8, 0, -1.6], [1.6, 3.2, 1.2]]} n={80} r={0.017} /></>
          : <><Man at={[0.6, 0, -0.42]} yaw={-0.5} shades="up" pose={{ hip: -0.4, feet: [{ p: [-0.13, 0, 0.16] }, { p: [0.15, 0, 0.02], pitch: 0.4 }], lean: 0.32, arms: [{ to: [-0.34, 0.5, 0.42], pole: [-1, 0.2, 0] }, { to: [0.12, 0.58, 0.38], pole: [1, -0.3, 0] }], head: { pitch: -0.16, yaw: -0.2 }, face: { smile: 0.9, blush: 0.6, sweat: (t * 0.7) % 1 } }} eyes={{ yaw: -0.3, pitch: -0.4 }} hands={[{ i: 0, dir: [-0.55, -0.45, 0.6], up: [0, 1, 0.5], pose: "flat" }, { i: 1, dir: [-0.2, -0.6, 0.7], up: [0, 1, 0.5], pose: "flat" }]} />
            {/* a dog looks for shade: there is a hand's width of it */}
            <Pup at={[-0.66, 0, -0.3]} yaw={-0.25} t={t} pant={1} s={0.95} sit up={0.05} /></>}
      </Studio>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} M ${a.x} ${a.y - 18} L ${a.x} ${a.y + 18} M ${b.x} ${b.y - 18} L ${b.x} ${b.y + 18}`} stroke={dec ? DEC : JUNE} strokeWidth={12} strokeLinecap="round" fill="none" /></svg>
      <Tag x={(a.x + b.x) / 2} y={a.y + 80} on={dec ? pop(t, T.s2 - 0.15) : pop(t, T.s30 - 0.4)} size={66} bg={dec ? "#BFE0F7" : "#F9C6DA"}>{!dec ? `${Math.round(100 / Math.tan(EJ))} սմ` : L < 0.95 ? `${Math.round(L * 100)} սմ` : `${(Math.round(L * 10) / 10).toString().replace(".", ",")} մ`}</Tag>
      <Tag p={[0, 0.62, 0]} view={cam} dx={dec ? -92 : 92} on={pop(t, T.stick - 0.2)} size={50}>1 մ</Tag>
      <Tag x={540} y={236} on={pop(t, T.shadow + 0.2)} size={56} bg={dec ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{dec ? "դեկտեմբերի ստվերը" : "հունիսի ստվերը"}</Tag>
      <Puffed k={sw} />
    </>
  );
};

// ================================================================ the length of the day: the Sun's height hour by hour over Yerevan, 21 June and 21 December
const HOURS = { j: [5.533, 20.567], d: [8.333, 17.633] };
const elev = (dec: boolean, h: number) => { const d = (dec ? -1 : 1) * TILT, no = dec ? 12.983 : 13.05; return Math.asin(Math.sin(LAT * RAD) * Math.sin(d) + Math.cos(LAT * RAD) * Math.cos(d) * Math.cos((h - no) * 15 * RAD)) / RAD; };
const HX = 0.9, hx = (h: number) => (h - 13) * HX, BAL: V3 = [1.725, 3.09, -3.12];
const DSKY: [number, [string, string, string]][] = [[-9, ["#2B3166", "#1A2150", "#0F1436"]], [-3, ["#C77F8E", "#5C5796", "#2A3069"]], [2, ["#FFB37C", "#E79AA0", "#7C86C4"]], [12, ["#FFE6BE", "#CFE3F4", "#86BFEA"]]];
const Days: React.FC<ShotP> = ({ t, T }) => {
  const dec = t > T.dd - 0.35, hr = dec ? lerp(HOURS.d[0] - 1.1, HOURS.d[1] + 1.6, clamp01((t - T.dd + 0.35) / 3.35)) : lerp(HOURS.j[0] - 1.6, HOURS.j[1] + 1.0, clamp01((t - T.dj + 0.4) / 3.3)), el = elev(dec, hr), day = clamp01((el + 5) / 14), night = 1 - day;
  const kj = clamp01((hr - HOURS.j[0]) / (HOURS.j[1] - HOURS.j[0])), kd = clamp01((hr - HOURS.d[0]) / (HOURS.d[1] - HOURS.d[0])), fj = dec ? 1 : kj, fd = dec ? kd : 0;
  const wide = { c: [0, 3.35, 0] as V3, h: 21.6, pitch: 0.09, fov: 40 }, near = { c: [BAL[0] + 0.12, BAL[1] + 1.2, BAL[2]] as V3, h: 3.3, pitch: 0.05, fov: 40 };
  const cam = shotAt(t, [{ at: 0, ...near, yaw: -0.18 }, { at: T.day.start + 0.75, dur: 2.0, ...wide, yaw: -0.05 }, { at: T.dj, dur: 6, ...wide, yaw: 0.05 }, { at: T.fewer - 0.35, dur: 1.35, ...near, yaw: 0.14 }]), close = t < T.day.start + 1.3 || t > T.fewer + 0.4;
  let i = 1; while (i < DSKY.length - 1 && el > DSKY[i][0]) i++; const q = clamp01((el - DSKY[i - 1][0]) / (DSKY[i][0] - DSKY[i - 1][0])), DS = (n: number) => (dec && n === 3 ? (["#FCE6D2", "#D8E1F0", "#A7BFE0"] as const) : DSKY[n][1]), sky = DS(i - 1).map((c, j) => hexMix(c, DS(i)[j], q)) as [string, string, string];
  const Y = (a: number) => 5.9 + a * 0.113, S: V3 = [hx(hr), Y(el), -10.5], path = (d: boolean) => { const [a, b] = d ? HOURS.d : HOURS.j; return Array.from({ length: 41 }, (_, j): V3 => { const h = lerp(a, b, j / 40); return [hx(h), Y(elev(d, h)), -10.6]; }); };
  const rod = (y: number, [a, b]: number[], c: string, u: number, on: boolean) => <group position={[0, y, 2.4]}><RBox at={[0, 0, 0]} size={[24 * HX, 1.45, 0.8]} r={0.5} mat={clay("#263061", { rough: 0.5 })} />{u > 0.01 ? <RBox at={[(hx(a) + hx(lerp(a, b, u))) / 2, 0, 0.12]} size={[hx(lerp(a, b, u)) - hx(a), 1.53, 0.8]} r={0.3} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.45, rough: 0.5 })} /> : null}
    <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} pts={[1.6, 2.5, 3.6, 4.6, 21.6, 22.5, 23.4, 24.3].map((h, j) => ({ p: [hx(h), 0.22 * (j % 2 ? 1 : -1), 0.42] as V3, r: 0.07 + 0.03 * (j % 3) }))} /><Ball at={[hx(1) - 0.1, 0, 0.1]} r={0.92} mat={clay(c)} />{on && u > 0 && u < 1 ? <Ball at={[hx(lerp(a, b, u)), 0, 0.4]} r={0.9} mat={clay("#FFF0A8", { emissive: "#FFD43B", glow: 0.9 })} /> : null}</group>;
  const cold = dec, gone = smooth((t - T.fewer + 0.5) / 0.35), bars = smooth((t - T.day.start - 1.9) / 0.6) * (1 - gone), pulse = 1 + 0.1 * bump(t, T.weak + 0.5, 0.7);
  return (
    <>
      <Studio view={cam} at={close ? [BAL[0], BAL[1] + 0.8, BAL[2]] : [0, 3, -2]} area={close ? 3 : 15} floor={false} keyDir={[Math.max(-15, Math.min(15, S[0])) * (close ? 0.5 : 1), Math.max(4, S[1] * 1.1), close ? 7 : 16]} light={lerp(0.25, dec ? 2.3 : 2.9, day)} ambient={lerp(0.42, 0.85, day)} keyColor={el < 14 ? "#FFC58C" : dec ? "#FFE9D0" : "#FFF4DE"}>
        <Sky c={sky} />{night > 0.3 ? <Soft color="#FFFFFF" pts={Array.from({ length: 150 }, (_, j) => ({ p: [(random(`dx${j}`) - 0.5) * 60, 6 + 36 * random(`dy${j}`), -50] as V3, r: 0.09 + 0.12 * random(`dq${j}`), a: (night - 0.3) * 1.2 * (0.6 + 0.4 * Math.sin(t * 3 + j)) }))} /> : null}
        <Street snow={dec ? 1 : 0} lit={night} parked={false} />{dec ? null : TREES.map(([x, z, s], j) => <mesh key={j} geometry={crown()} material={clay(["#6FAE4E", "#83B84E", "#5C9C5A"][j], { rough: 0.9, env: 0.4 })} position={[x, 0.35, z]} scale={s * 1.15} castShadow receiveShadow />)}
        <RBox at={[0, -0.56, -0.9]} size={[27.2, 0.7, 12]} r={0.12} mat={clay(dec ? "#DCE5F2" : "#8FBF5C", { rough: 0.95 })} />
        {([[false, JUNE, fj, "j"], [true, DEC, fd, "d"]] as const).map(([d, c, u, n]) => <Tube key={n} name={`se-sun${n}`} pts={path(d)} r={0.09} to={Math.max(0.001, u)} mat={clay(c, gone > 0.04 ? { emissive: c, glow: 0.4, opacity: r10(1 - gone) } : { emissive: c, glow: 0.4 })} shadow={false} />)}
        {el > -6 ? <SunC at={S} r={1.2} t={t} view={cam} look={[0.6 * Math.cos(kj * 3), -0.7]} smile={0.9} glow={dec ? 0.7 : 1} /> : null}
        {close && night > 0.3 ? <pointLight position={[BAL[0] + 0.5, BAL[1] + 1.7, BAL[2] + 1.3]} color="#FFC988" intensity={3.6 * night} distance={5} decay={0.6} /> : null}
        <Man at={[BAL[0] + (cold ? 0.006 * Math.sin(t * 42) : 0), BAL[1], BAL[2]]} yaw={0.1} dec={cold}
          pose={cold ? { arms: HUG, face: { smile: -0.6, worry: 0.8, blush: 1 }, head: { yaw: 0.1, pitch: 0 } } : { arms: [{ to: [-0.42, 1.68, 0.02], pole: [-1, 0.1, 0] }, { to: [0.42, 1.68, 0.02], pole: [1, 0.1, 0] }], face: { smile: 0.8, open: 0.8, blush: 0.6 }, head: { pitch: -0.12, roll: 0.06 * Math.sin(t * 2) } }} hands={cold ? HUGH : [{ i: 0, dir: [-0.5, 1, 0], up: [0, 0, -1], pose: "fist" }, { i: 1, dir: [0.5, 1, 0], up: [0, 0, -1], pose: "fist" }]} eyes={{ open: cold ? 0.8 : 0.35, yaw: cold ? 0.3 : 0, pitch: cold ? 0.2 : 0 }} />
        {dec && close ? <Breath t={t} at={[BAL[0] + 0.03, BAL[1] + 1.5, BAL[2] + 0.24]} d={[0.44, 0, 0.12]} /> : null}
        {dec ? <Flakes t={t} box={close ? [[-0.6, 2.4, -3], [4.2, 7, -1]] : [[-14, 0, -3], [14, 16, 4]]} n={close ? 90 : 220} r={close ? 0.028 : 0.085} v={close ? 0.75 : 2} /> : null}
        {bars > 0.02 ? <group scale={[1, bars, 1]}>{rod(-2.5, HOURS.j, JUNE, fj, !dec)}{rod(-4.65, HOURS.d, DEC, fd, dec)}</group> : null}
      </Studio>
      <Tag p={[hx(13), -2.5, 3]} view={cam} on={pop(t, T.h15 - 0.1) * (1 - gone)} size={40} bg="#F9C6DA">15 ժամ</Tag><Tag p={[hx(13), -4.65, 3]} view={cam} on={pop(t, T.h9 - 0.1) * (1 - gone) * pulse} size={40} bg="#BFE0F7">9 ժ 18 ր</Tag>
      <Tag x={540} y={236} on={pop(t, T.day.start + 0.3) * (1 - ramp(t, T.dj - 0.25, 0.2))} size={56} bg="#FFE9A8">ցերեկվա տևողությունը</Tag>
      <Tag x={540} y={236} on={pop(t, T.dj) * (t < T.weak - 0.2 ? 1 : 0)} size={58} bg={dec ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{dec ? "դեկտեմբեր" : "հունիս"}</Tag><Puffed k={T.dd - 0.35 - t} w={0.16} m={0.55} />
      <Tag x={540} y={236} on={pop(t, T.weak)} size={46} bg="#FFE9A8">ավելի թույլ + ավելի քիչ ժամ</Tag>
    </>
  );
};

// ================================================================ how much each of the two changes: sunlight in glass tubes, true to scale
const Jar: React.FC<{ at: V3; h: number; k: number; H: number; c: string; r?: number; t: number }> = ({ at, h, k, H: G, c, r = 0.17, t }) => { const y = 0.05 + h * k, pour = k > 0.02 && k < 0.985 ? 1 : 0; return (
  <group position={at}><mesh position={[0, 0.022, 0]} material={clay(c)} castShadow receiveShadow><cylinderGeometry args={[r * 1.25, r * 1.35, 0.045, 48]} /></mesh>
    {k > 0.01 ? <><mesh position={[0, 0.05 + (h * k) / 2, 0]} scale={[1, h * k, 1]} material={clay("#FFC928", { emissive: LIGHT, glow: 0.6, rough: 0.3, coat: 0.5 })} castShadow><cylinderGeometry args={[r * 0.9, r * 0.9, 1, 44]} /></mesh><mesh position={[0, y + 0.002, 0]} material={clay("#FFE98A", { emissive: "#FFD84A", glow: 0.7 })}><cylinderGeometry args={[r * 0.88, r * 0.88, 0.006, 44]} /></mesh>
      <Swarm shadow={false} max={9} mat={clay("#FFF3B8", { emissive: "#FFE98A", glow: 0.9 })} pts={Array.from({ length: 9 }, (_, i) => { const u = (((i / 9 + t * 0.32) % 1) + 1) % 1, a = i * 2.4; return { p: [Math.cos(a) * r * 0.86, 0.06 + (h * k - 0.03) * u, Math.sin(a) * r * 0.86] as V3, r: 0.011 }; })} /></> : null}
    {pour ? <mesh position={[0, y + 1.2, 0]} material={once("se-pour", () => new THREE.MeshBasicMaterial({ color: "#FFD95E", transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }))}><cylinderGeometry args={[0.045, 0.03, 2.4, 20]} /></mesh> : null}
    <mesh position={[0, 0.045 + G / 2, 0]} material={clay("#FFFFFF", { opacity: 0.17, rough: 0.04, coat: 1, env: 1.6, side: THREE.DoubleSide })}><cylinderGeometry args={[r, r, G, 48, 1, true]} /></mesh><mesh position={[0, 0.045 + G, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { opacity: 0.6, rough: 0.05, coat: 1, env: 1.6 })}><torusGeometry args={[r, 0.011, 12, 60]} /></mesh></group>); };
const Dashes: React.FC<{ a: V3; b: V3; k: number; c?: string }> = ({ a, b, k, c = "#FFFFFF" }) => <>{Array.from({ length: 14 }, (_, j) => j / 14 < k ? <Seg key={j} a={mix3(a, b, j / 14)} b={mix3(a, b, (j + 0.55) / 14)} r={0.0085} mat={clay(c, { emissive: c, glow: 0.4 })} shadow={false} /> : null)}</>;
const Seven: React.FC<ShotP> = ({ t, T }) => {
  const s = T.dj1, B = 0.8, g1 = smooth((t - s + 0.1) / 0.8), g2 = smooth((t - s - 0.35) / 0.8), plus = smooth((t - T.p7 + 0.55) / 0.8), TY = 0.74, hj = B, hd = B * lerp(1, 1.069, plus), wow = bump(t, T.p7 + 0.2, 1.8);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.18, 0], h: 2.35, yaw: 0.14, pitch: 0.1 }, { at: s - 0.1, dur: 2.4, c: [0, 1.24, 0], h: 2.0, yaw: 0.02, pitch: 0.08 }, { at: T.p7 - 0.5, dur: 2.6, c: [0.18, 1.42, 0], h: 1.52, yaw: -0.08, pitch: 0.06 }]);
  return (
    <>
      <Moon view={cam} t={t} earth={[-1.5, 2.95, -5]}>
        <RBox at={[0, TY - 0.045, 0]} size={[1.75, 0.08, 0.6]} r={0.02} mat={clay("#C98B52", { rough: 0.6 })} /><Trestle x={-0.66} h={TY - 0.08} /><Trestle x={0.66} h={TY - 0.08} />
        <Jar at={[-0.5, TY, 0.02]} h={hj} k={g1} H={1.02} c={JUNE} t={t} /><Jar at={[0.5, TY, 0.02]} h={hd} k={g2} H={1.02} c={DEC} t={t} />
        <Dashes a={[-0.36, TY + 0.05 + B, -0.72]} b={[0.4, TY + 0.05 + B, -0.72]} k={plus} />{plus > 0.4 ? <Dashes a={[0.29, TY + 0.05 + B, 0.21]} b={[0.71, TY + 0.05 + B, 0.21]} k={1} /> : null}
        {plus > 0.05 ? <mesh position={[0.5, TY + 0.05 + B + (B * 0.069 * plus) / 2, 0.02]} material={clay("#FF9A1F", { emissive: "#FF8A00", glow: 0.7 })}><cylinderGeometry args={[0.1545, 0.1545, B * 0.069 * plus, 44]} /></mesh> : null}
        <Man at={[0, 0, -0.44]} suit pose={{ arms: [{ to: [-0.25, 0.86, 0.3], pole: [-1, 0.1, -0.4] }, { to: mix3([0.25, 0.86, 0.3], [0.36, 1.5, 0.3], plus), pole: [1, -0.4, 0] }], lean: 0.12, head: { yaw: lerp(0, 0.24, plus), pitch: 0.06 }, face: { smile: 0.3, brow: 0.8 * wow, blush: 0.6, worry: 0.2 } }} eyes={{ yaw: lerp(0.3 * Math.sin(t * 2.4), 0.42, plus), pitch: -0.08 }} hands={[{ i: 0, dir: [0.1, -0.15, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: plus > 0.5 ? [0.35, 0.1, 1] : [-0.1, -0.15, 1], up: plus > 0.5 ? [1, 0, -0.2] : [0, 1, 0.2], pose: "flat" }]} />
      </Moon>
      <Tag p={[-0.5, TY - 0.05, 0.34]} view={cam} dy={30} on={g1} size={44} bg={JUNE} ink="#FFFFFF" line="#FFFFFF">հուլիս</Tag><Tag p={[0.5, TY - 0.05, 0.34]} view={cam} dy={30} on={g2} size={44} bg={DEC} ink="#FFFFFF" line="#FFFFFF">հունվար</Tag>
      <Tag x={540} y={204} on={pop(t, s + 0.2)} size={46}>հեռավորություն</Tag><Tag x={540} y={322} on={pop(t, T.p7 - 0.1)} size={70} bg="#FFE9A8">+ 7%</Tag>
    </>
  );
};
const Twice: React.FC<ShotP> = ({ t, T }) => {
  const s = T.but2, B = 0.72, g3 = smooth((t - s - 0.1) / 0.8), g4 = smooth((t - T.x2 + 1.55) / 1.75), up = clamp01(g4 * 2.155 - 0.9), wow = smooth((t - T.x2 + 0.5) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 3.3, yaw: -0.14, pitch: 0.1 }, { at: s - 0.1, dur: 6.2, c: [0.03, 1.16, 0], h: 2.82, yaw: 0.07, pitch: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} ambient={0.72} shade={0.84} keyDir={[3.4, 6, 4.6]} light={2.8}>
        <Sky c={["#FBEBDC", "#CFE3F4", "#8FC4EC"]} /><Ararat at={[-0.6, -2.4, -46]} s={0.19} />
        {/* the left half of the street is December, the right half June */}
        <RBox at={[-15, -0.17, 0.5]} size={[30, 0.2, 23]} r={0.02} mat={clay(UNDER.d, { rough: 0.95 })} /><RBox at={[15, -0.17, 0.5]} size={[30, 0.2, 23]} r={0.02} mat={clay(UNDER.j, { rough: 0.95 })} />
        <Built g={halfGeo("d")} mat={painted(0.92, { env: 0.35 })} shadow={false} /><Built g={halfGeo("j")} mat={painted(0.92, { env: 0.35 })} shadow={false} />
        <Houses at={[-7.35, 0, -5.6]} s={0.5} snow lit={0.6} /><Houses at={[7.45, 0, -5.6]} s={0.5} lit={0} />
        <Tree at={[-1.95, 0, -2.3]} dec s={0.95} /><Tree at={[2.0, 0, -2.3]} s={0.95} yaw={0.5} />
        <group position={[-1.62, 0, 0.5]} rotation={[0, 0.5, 0]}><Snowman s={0.85} /></group><Pup at={[1.72, 0, 0.55]} yaw={Math.PI + 0.5} t={t} pant={1} s={0.95} sit up={0.2} />
        <Flakes t={t} box={[[-3.4, 0, -2.4], [-0.15, 4.4, 1.4]]} n={120} r={0.02} />
        <Jar at={[-0.8, 0, 0.1]} h={B} k={g3} H={1.75} c={DEC} r={0.2} t={t} /><Jar at={[0.8, 0, 0.1]} h={B * 2.155} k={g4} H={1.75} c={JUNE} r={0.2} t={t} />
        <Dashes a={[-0.58, 0.05 + B, 0.3]} b={[1.02, 0.05 + B, 0.3]} k={smooth((t - T.tiltW - 0.4) / 0.8)} c="#2E2933" />
        <Man at={[0, 0, -0.32]} yaw={0.1} look={{ top: "#4F63B8", legs: "#4A5578", hair: "#4A3428", logo: false, sleeve: "#4F63B8" }} pose={{ arms: [{ to: mix3([-0.27, 1.0, 0.1], [-0.36, 1.58, 0.16], wow), pole: mix3([-1, -0.1, -0.5], [-1, -0.2, -0.2], wow) }, { to: mix3([0.27, 1.0, 0.1], [0.32, 1.62, 0.2], wow), pole: mix3([1, -0.1, -0.5], [1, -0.2, -0.2], wow) }], lean: -0.06 * wow, head: { yaw: lerp(-0.25, 0.35, clamp01(g4 * 4)), pitch: lerp(0.1, -0.12, up) }, face: { smile: 0.5, open: 0.9 * wow, brow: wow, blush: 0.7 } }} eyes={{ yaw: lerp(-0.4, 0.42, clamp01(g4 * 4)), pitch: lerp(-0.4, 0.15, up) }}
          hands={[{ i: 0, dir: wow > 0.3 ? [-0.3, 1, 0.2] : [0.8, -0.2, 0.6], up: wow > 0.3 ? [0, 0, -1] : [-0.4, 1, 0], pose: "open" }, { i: 1, dir: wow > 0.3 ? [0.3, 1, 0.2] : [-0.8, -0.2, 0.6], up: wow > 0.3 ? [0, 0, -1] : [0.4, 1, 0], pose: "open" }]} onHead={<Hat />} />
      </Studio>
      <Tag p={[-0.8, 0, 0.35]} view={cam} dy={46} on={g3} size={44} bg={DEC} ink="#FFFFFF" line="#FFFFFF">դեկտեմբեր</Tag><Tag p={[0.8, 0, 0.35]} view={cam} dy={46} on={pop(t, s + 0.5)} size={44} bg={JUNE} ink="#FFFFFF" line="#FFFFFF">հունիս</Tag>
      <Tag x={540} y={204} on={pop(t, T.tiltW - 0.05)} size={46}>թեքություն</Tag><Tag x={540} y={326} on={pop(t, T.x2 + 0.1)} size={78} bg="#FFD43B">× 2,2</Tag>
    </>
  );
};
const halfGeo = (c: "j" | "d") => build(`se-half${c}`, () => Array.from({ length: 6 * 8 }, (_, i): Part => { const x = (i % 6) + 0.5, z = Math.floor(i / 6) - 4; return { g: BX(0.976, 0.08, 0.976, 0.014), c: PAVE[c][Math.floor(random(`pv${i}`) * PAVE[c].length)], at: [c === "d" ? -x : x, -0.04, z] }; }));

// ================================================================ measure your own shadow: looking south, the Sun behind the hero, the shadow comes to us
const Measure: React.FC<ShotP> = ({ t, T }) => {
  const j = during(t, T.juneT - 0.2, T.farW - 0.25, 0.4), june = j > 0.5, e = lerp(ED, EJ, j), AZ = 0.46, top = 1.84, L = top / Math.tan(e), LD = top / Math.tan(ED), R = lerp(4.2, 2.45, j), u: V3 = [-Math.sin(AZ), 0, Math.cos(AZ)], n: V3 = [Math.cos(AZ), 0, Math.sin(AZ)], late = smooth((t - T.farW + 0.5) / 0.7);
  const run = smooth((t - T.measure + 0.35) / 1.3), tape = june ? Math.min(run * LD, L) : Math.max(0.12, run * L), S: V3 = [Math.sin(AZ) * Math.cos(e) * R, Math.sin(e) * R, -Math.cos(AZ) * Math.cos(e) * R], off = 0.42, P = (d: number, o = off): V3 => [u[0] * d - n[0] * o, 0, u[2] * d - n[2] * o];
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.0, 0.8], h: 4.3, yaw: 0.14, pitch: 0.24, fov: 44 }, { at: T.take.start, dur: 2.6, c: [-0.6, 0.9, 1.25], h: 3.95, yaw: 0.03, pitch: 0.3, fov: 44 }, { at: T.juneT - 0.2, dur: 1.4, c: [0.0, 1.16, 0.2], h: 3.5, yaw: -0.05, pitch: 0.2, fov: 44 }, { at: T.farW - 0.3, dur: 2.2, c: [0.42, 1.24, 0], h: 3.5, yaw: -0.12, pitch: 0.1, fov: 44 }]);
  const wave = Math.sin(t * 9);
  const pose: ToyPose = late > 0.05 ? { arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.4, 1.62, 0.08], pole: [1, -0.3, -0.2] }], head: { yaw: 0.3, pitch: -0.06 }, face: { smile: 1, open: 0.45, blush: 1, brow: 0.4 } }
    : { arms: [{ to: [-0.3, 0.98, 0.26], pole: [-1, -0.5, 0] }, { to: june ? [0.13, 1.72, 0.27] : [0.06, 1.0, 0.3], pole: [1, -0.4, 0] }], lean: june ? -0.02 : 0.1, head: { pitch: june ? 0.02 : 0.05, yaw: -0.12 }, face: { smile: 0.8, open: june ? 0.4 : 0, blush: 0.9, brow: june ? 0.6 : 0.2 } };
  return (
    <Studio view={cam} at={[-0.5, 0.6, 0.8]} area={4.4} floor={false} keyDir={[S[0] * 3, S[1] * 3, S[2] * 3]} {...DAYLIGHT} ambient={0.66} light={lerp(4.4, 3.1, j)} keyColor={june ? GOLD.j : GOLD.d}>
      <Square c={june ? "j" : "d"} t={t} far={17} hills={false} town={false} tree={false} fount={false} /><Built g={paveGeo(june ? "j" : "d")} at={[0, 0, 9]} mat={painted(0.92, { env: 0.35 })} shadow={false} /><Ararat at={[1.6, -0.6, -46]} s={0.26} /><Ball at={[2, -6.1, -34]} r={[30, 7.2, 5]} mat={clay(june ? "#A9C96B" : "#DDE6F3", { rough: 1 })} shadow={false} />
      <Houses at={[-8.35, 0, -7.6]} s={0.6} snow={!june} lit={0.3} /><Houses at={[11.4, 0, -7.6]} s={0.6} snow={!june} lit={0.3} />
      <Tree at={[-2.15, 0, -2.6]} dec={!june} s={1.0} yaw={0.3} /><Tree at={[3.6, 0, -5.0]} dec={!june} s={0.95} fruit={false} c="#8DBB55" /><Tree at={[-0.9, 0, -8.4]} dec={!june} s={0.9} fruit={false} c="#5C9C5A" /><Fountain at={[-1.35, 0, -1.3]} dec={!june} t={t} />
      <Man at={[0, 0, 0]} yaw={late > 0.05 ? 0.3 : 0} dec={!june} shades={june ? "up" : undefined} pose={pose} eyes={late > 0.05 ? { yaw: 0.5, pitch: 0.14 } : { yaw: -0.22, pitch: june ? -0.3 : -0.42 }} hands={late > 0.05 ? [{ i: 1, dir: [0.25 + 0.3 * wave, 1, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [-0.3, -0.5, 0.8], up: [0, 1, 0.5], pose: "open" }, june ? { i: 1, dir: [-0.85, 0.3, 0.1], up: [0, 1, 0.3], pose: "flat" } : { i: 1, dir: [-0.6, -0.1, 0.7], up: [0, 1, 0.3], pose: "open" }]} />
      {/* the dog runs the tape along the shadow */}
      {tape > 0.05 ? <group position={P(tape / 2)} rotation={[0, -AZ, 0]}><RBox at={[0, 0.012, 0]} size={[0.11, 0.012, tape]} r={0.003} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 0.15 })} shadow={false} />{Array.from({ length: Math.floor(tape * 4) }, (_, i) => <RBox key={i} at={[i % 4 === 3 ? 0 : 0.028, 0.02, -tape / 2 + (i + 1) * 0.25]} size={[i % 4 === 3 ? 0.1 : 0.05, 0.004, 0.014]} r={0.001} mat={clay("#2E2933")} shadow={false} />)}</group> : null}
      <Pup at={late > 0.05 ? [-0.62, 0, 0.42] : P(tape + 0.42, off + 0.02)} yaw={late > 0.05 ? 0.35 : -(Math.PI / 2) - AZ + (run > 0.98 ? Math.PI - 0.9 : 0)} t={t} dec={!june} pant={june ? 1 : 0} run={run > 0.02 && run < 0.98 ? 1 : 0} sit={run >= 0.98} s={0.95} />
      <SunC at={S} r={lerp(0.36, 0.3, j)} t={t} view={cam} look={late > 0.05 ? [-0.7, -0.5] : [-0.6, -0.8]} smile={1} wink={bump(t, T.low + 0.15, 0.6)} />
      {june ? null : <><Flakes t={t} box={[[-3.4, 0, -3], [3.4, 5, 2.6]]} n={130} r={0.02} />{late <= 0.05 ? <Breath t={t} at={[0, 1.5, 0.24]} d={[-0.44, 0, 0.14]} /> : null}</>}
    </Studio>
  );
};
const JuneFlash: React.FC<{ t: number; T: Tm }> = ({ t, T }) => <><Puffed k={T.juneT - t} /><Puffed k={T.farW - 0.45 - t} /></>;

const HOOK = "Ե՞րբ ենք Արեգակին|ամենամոտը", CLOSE = "Ձմռանն Արեգակը հեռու չէ։|Այն ցածր է";
// the title on the night sky: a white first line, the channel's highlighter under the second
const RING = [...Array.from({ length: 16 }, (_, i) => `${(5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #232A66`), "0 6px 20px #0B0F33"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 80 }) => { const L = text.split("|"); return on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 164, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i ? "#2E2933" : "#FFFFFF", textShadow: i ? "none" : RING, background: i ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>); };
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  // [from, shot, night]: between two night shots the cut dips to the dark, not to cream
  const plan: [number, React.FC<ShotP>, boolean][] = [[-1, Hook, true], [T.answer.start - 0.12, Nearest, true], [T.when - 0.12, Cold, false], [T.distance.start - 0.05, Above, true], [T.diff - 0.12, Rods, true], [T.aus.start - 0.05, Both, false], [T.tilt.start - 0.1, Lean, false], [T.year - 0.3, Lap, true], [T.june - 0.2, Noon, true], [T.dec - 0.15, NoonDec, true], [T.yer.start - 0.05, Turn, true],
    [T.yj - 0.12, Heights, false], [T.spread.start - 0.1, Spread, false], [T.shadow - 0.15, Stick, false], [T.day.start - 0.1, Days, false], [T.doubt.start - 0.05, Doubt, true], [T.dj1 - 0.12, Seven, true], [T.but2 - 0.12, Twice, false], [T.take.start - 0.1, Measure, false], [end + 0.25, Hook, true]];
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], back = shot === plan.length - 1;
  let dip = 0, dark = false;
  // Nearest goes on where Hook ends, so there is no dip between them
  plan.forEach(([c, , n], i) => { if (i === 0 || i === 1) return; const d = 1 - Math.min(1, Math.abs(t - c) / 0.13); if (d > dip) { dip = d; dark = n && plan[i - 1][2]; } });
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      {t > T.take.start && t < end ? <JuneFlash t={t} T={T} /> : null}
      <div style={{ position: "absolute", inset: 0, background: dark ? "#171B45" : "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.answer.start + 0.2 ? <NTitle text={HOOK} on={1 - ramp(t, T.answer.start - 0.3, 0.3)} /> : null}
      {t > T.farW - 0.2 ? <Title text={CLOSE} on={ramp(t, T.farW - 0.05, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.answer.start + 0.02, name: "ding" }, { t: T.when - 0.2, name: "whoosh" }, { t: T.not, name: "thud" }, { t: T.three, name: "ding" }, { t: T.all + 0.05, name: "pop" }, { t: T.aw - 0.1, name: "pop" }, { t: T.n23, name: "tick" }, { t: T.yer.start + 0.2, name: "whoosh" },
    { t: T.n73 + 0.3, name: "ding" }, { t: T.twice + 0.2, name: "ding" }, { t: T.s30, name: "pluck1" }, { t: T.s2, name: "pluck2" }, { t: T.x2 + 0.2, name: "chime" }, { t: T.low, name: "tick" },
  ];
};
export const SEASONS: StudioDef = { id: "Seasons3D", short: "seasons_tilt", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "answer", "distance", "australia", "tilt", "yerevan", "spread", "daylight", "doubt", "takeaway"] };
