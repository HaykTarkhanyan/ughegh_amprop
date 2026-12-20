// plane_ears: why the ears block on a plane (03_shorts/plane_ears, storyboard in its beats' `visual`). A cutaway of the
// ear in 3D: the canal with outside air, the eardrum, the middle-ear air pocket and the thin tube down to the throat,
// which is squeezed shut until a swallow opens it. Air is drawn as dots; their density is the pressure. The drum bulges toward the side with
// less air, the tube opens on swallows. The plane shots and the altitude scale (Zvartnots, Sevan, the cabin band) frame
// it. The pressure story is one function of time (pressures), so the drum, the dots, the tube and the two pressure
// bars under the ear always agree. Everyday versions of the same push (a chips bag that puffs up on the climb, a capped
// bottle that crumples on the way down) sit beside the bars.
//
// Layout (kit3): the ear fills the top three quarters of CANVAS_TOP-CANVAS_BOTTOM, the bars and pills the band under
// it (OVERLAY_TOP-CANVAS_BOTTOM); nothing that matters goes right of RAIL_X.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { random, useVideoConfig } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, pop, ramp } from "../theme";
import type { SceneProps, Timeline } from "./ThreeShort";
import { CANVAS_BOTTOM, CANVAS_TOP, CameraRig, PAPER, PaperLights, RAIL_X, camAt, clamp01, toScreen, window01 } from "./kit3";
import type { CamKey, V3 } from "./kit3";

const CANVAS = { top: CANVAS_TOP, height: CANVAS_BOTTOM - CANVAS_TOP };
const OVERLAY_TOP = CANVAS_TOP + 650;
const DRUM_X = -0.55;
const POCKET: V3 = [0.5, 0, 0];
const TUBE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.8, -0.65, 0), new THREE.Vector3(1.25, -1.5, 0), new THREE.Vector3(1.7, -2.4, 0), new THREE.Vector3(2.05, -3.25, 0),
]);

const times = (S: Timeline) => ({
  hook: S.beat("hook"),
  cut: S.at("hook", "Մեղավորն"),
  air: S.at("hook", "օդն"),
  pocket: S.beat("pocket"),
  tubeWord: S.at("pocket", "խողովակով"),
  swallow: S.at("pocket", "կուլ"),
  yawn: S.at("pocket", "հորանջում"),
  cabin: S.beat("cabin"),
  sevan: S.at("cabin", "Սևանի"),
  band: S.at("cabin", "2400"),
  climb: S.beat("climb"),
  bag: S.at("climb", "չիպսի"),
  extra: S.at("climb", "Ավելորդ"),
  descent: S.beat("descent"),
  denser: S.at("descent", "խտանում"),
  bottle: S.at("descent", "շիշը"),
  valveWord: S.at("descent", "փականի"),
  early: S.beat("early"),
  lateSwallow: S.at("early", "կուլ"),
  soon: S.at("early", "վաղ"),
  fix: S.beat("fix"),
  tips: [S.at("fix", "Կուլ"), S.at("fix", "հորանջիր"), S.at("fix", "ծամոն"), S.at("fix", "քիթդ")],
  take: S.beat("takeaway"),
  sevanRoad: S.at("takeaway", "Սևան"),
});
type Times = ReturnType<typeof times>;

// outside and middle-ear pressure (1 = ground level, about 0.7 = cabin) and how open the tube is (0..1)
const pressures = (t: number, T: Times) => {
  let out = 1;
  let inner = 1;
  let open = 0;
  if (t < T.pocket.start) {
    inner = 0.72; // the hook shows a landing: the drum pressed in
  } else if (t < T.climb.start) {
    open = Math.max(window01(t, T.swallow, T.swallow + 0.8, 0.2), window01(t, T.yawn, T.yawn + 0.8, 0.2));
  } else if (t < T.descent.start) {
    out = 1 - 0.3 * ramp(t, T.climb.start + 0.3, 2.6);
    inner = lerp(1, out, ramp(t, T.extra + 0.2, 1.4));
    open = window01(t, T.extra, T.extra + 2.0, 0.3);
  } else if (t < T.early.start) {
    out = 0.7 + 0.3 * ramp(t, T.denser, 2.0);
    inner = 0.7;
  } else if (t < T.fix.start) {
    // "what if you wait": the descent starts over and the difference grows while the tube stays shut; on «վաղ» it goes
    // back to the start of the descent, where the tips still work
    const grown = lerp(0.73, 1, ramp(t, T.early.start + 0.7, Math.max(1, T.soon - T.early.start - 2)));
    out = t < T.early.start + 0.5 ? lerp(1, 0.73, ramp(t, T.early.start, 0.5)) : lerp(grown, 0.8, ramp(t, T.soon, 0.6));
    inner = 0.7;
  } else if (t < T.take.start) {
    out = 0.8;
    inner = 0.7 + T.tips.reduce((s, x) => s + 0.025 * ramp(t, x + 0.2, 0.8), 0);
    open = Math.max(...T.tips.map((x) => window01(t, x, x + 0.9, 0.2)));
  } else {
    out = 1 - 0.12 * ramp(t, T.take.start + 1.0, 4);
  }
  return { out, inner, open, bulge: Math.max(-1, Math.min(1, (inner - out) * 2.4)) };
};

// fixed random points for the air dots: in the canal (outside air) and in the pocket (middle-ear air)
const CANAL_DOTS = Array.from({ length: 70 }, (_, i): V3 => {
  const a = random(`c-a-${i}`) * Math.PI * 2;
  const r = Math.sqrt(random(`c-r-${i}`)) * 0.62;
  return [lerp(-4.0, -0.8, random(`c-x-${i}`)), Math.sin(a) * r, Math.cos(a) * r];
});
const POCKET_DOTS = Array.from({ length: 40 }, (_, i): V3 => {
  const v = new THREE.Vector3(random(`p-x-${i}`) - 0.5, random(`p-y-${i}`) - 0.5, random(`p-z-${i}`) - 0.5).normalize();
  const r = Math.cbrt(random(`p-r-${i}`)) * 0.62;
  return [POCKET[0] + v.x * r + 0.05, v.y * r, v.z * r];
});

const Dots: React.FC<{ pts: V3[]; density: number; color: string; t: number; seed: number }> = ({ pts, density, color, t, seed }) => {
  const n = Math.round(pts.length * density);
  return (
    <>
      {pts.slice(0, n).map((p, i) => (
        <mesh key={i} position={[p[0] + 0.05 * Math.sin(t * 2.3 + i * 1.7 + seed), p[1] + 0.05 * Math.cos(t * 2.9 + i), p[2]]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </>
  );
};

const Ear: React.FC<{ t: number; P: ReturnType<typeof pressures>; pain: number }> = ({ t, P, pain }) => {
  const drumColor = `#${new THREE.Color(PAPER.pink).lerp(new THREE.Color("#D7263D"), pain).getHexString()}`;
  const dome = Math.abs(P.bulge) < 0.03 ? 0.03 : P.bulge * 0.8;
  const tubeR = lerp(0.05, 0.19, P.open); // a soft tube: its walls lie together until it opens
  // dots that travel up or down the tube while it is open (up into the pocket in the fix beat, down on the climb)
  const flow = Array.from({ length: 5 }, (_, i) => {
    const k = (t * 0.7 + i / 5) % 1;
    return TUBE.getPoint(P.inner < P.out ? 1 - k : k);
  });
  return (
    <group>
      {/* ear canal and its opening */}
      <mesh position={[-2.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.8, 0.95, 3.7, 40, 1, true]} />
        <meshStandardMaterial color={PAPER.skin} side={THREE.DoubleSide} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh position={[-4.25, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.98, 0.14, 16, 48]} />
        <meshStandardMaterial color="#EDB58E" />
      </mesh>
      {/* eardrum: a rim and a dome that bulges toward the side with less air (+ out to the canal, - in) */}
      <mesh position={[DRUM_X, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.8, 0.06, 12, 48]} />
        <meshStandardMaterial color={PAPER.ink} />
      </mesh>
      <mesh position={[DRUM_X, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.8, dome, 0.8]}>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={drumColor} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
      {/* middle-ear pocket */}
      <mesh position={POCKET}>
        <sphereGeometry args={[0.9, 40, 28]} />
        <meshStandardMaterial color="#C4EBDD" side={THREE.DoubleSide} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* the tube to the throat and the throat */}
      <mesh>
        <tubeGeometry args={[TUBE, 48, tubeR, 14, false]} />
        <meshStandardMaterial color={PAPER.teal} transparent opacity={0.75} />
      </mesh>
      <mesh position={[2.75, -4.3, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 2.2, 32, 1, true]} />
        <meshStandardMaterial color="#F3B7C6" side={THREE.DoubleSide} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <Dots pts={CANAL_DOTS} density={P.out} color={PAPER.dim} t={t} seed={0} />
      <Dots pts={POCKET_DOTS} density={P.inner} color={PAPER.teal} t={t} seed={3} />
      {P.open > 0.05
        ? flow.map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshStandardMaterial color={PAPER.teal} transparent opacity={P.open} />
            </mesh>
          ))
        : null}
    </group>
  );
};

const Plane: React.FC<{ pos: V3; pitch: number }> = ({ pos, pitch }) => (
  <group position={pos} rotation={[0, -0.35, pitch]}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.55, 4.6, 8, 24]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0.2, -0.15, 0]}>
      <boxGeometry args={[1.3, 0.08, 6.4]} />
      <meshStandardMaterial color="#E4E8EE" />
    </mesh>
    <mesh position={[-2.5, 0.75, 0]} rotation={[0, 0, -0.35]}>
      <boxGeometry args={[0.9, 1.3, 0.08]} />
      <meshStandardMaterial color={PAPER.pink} />
    </mesh>
    <mesh position={[-2.55, 0.15, 0]}>
      <boxGeometry args={[0.6, 0.06, 2.2]} />
      <meshStandardMaterial color="#E4E8EE" />
    </mesh>
    {[-1.6, 1.6].map((z) => (
      <mesh key={z} position={[0.55, -0.45, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.22, 0.22, 0.9, 20]} />
        <meshStandardMaterial color={PAPER.teal} />
      </mesh>
    ))}
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[-1.7 + i * 0.42, 0.14, 0.53]}>
        <sphereGeometry args={[0.08, 10, 8]} />
        <meshStandardMaterial color={PAPER.ink} />
      </mesh>
    ))}
  </group>
);

const Ground: React.FC = () => (
  <group position={[0, -5, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[80, 60]} />
      <meshStandardMaterial color="#E6F4EE" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, -0.35]} position={[4, 0.01, 2]}>
      <planeGeometry args={[18, 1.6]} />
      <meshStandardMaterial color="#C9C2BA" />
    </mesh>
  </group>
);

// the ear camera: about 100 px per unit, the ear (x -4.4..3.5, y 1..-5.4) in the top 650 px of the canvas, left of
// RAIL_X. Hard cuts land exactly on the frame where the shot switches (a key arrives a hair before the beat starts).
const EAR_CAM = { pos: [0.1, -2.9, 11.8] as V3, look: [0.1, -3.3, 0] as V3, fov: 40 };
const CUT = (at: number) => ({ at: at - 0.002, dur: 0.001 });
const camKeys = (T: Times): CamKey[] => [
  { at: 0, pos: [0.5, 0.8, 12], look: [-0.5, 0.2, 0], fov: 40 },
  { ...CUT(T.cut), ...EAR_CAM },
  { ...CUT(T.cabin.start), pos: [6.5, 0.5, 22], look: [6.5, 0.5, 0], fov: 40 },
  { ...CUT(T.climb.start), ...EAR_CAM },
];

const Pill: React.FC<{ text: string; x: number; y: number; on: number; color?: string; size?: number }> = ({ text, x, y, on, color = PAPER.ink, size = 36 }) =>
  on <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(on, 1.1)})`, opacity: clamp01(on * 2), fontFamily: FONT, fontSize: size, fontWeight: 800, color, background: "#ffffffE6", border: `4px solid ${color}`, borderRadius: 16, padding: "4px 16px", whiteSpace: "nowrap" }}>{text}</div>
  );

// altitude scale on the left: 0-3000 m, Zvartnots, Yerevan, Sevan, the cabin band
const ALT = { x: 100, top: CANVAS_TOP + 120, bottom: CANVAS_BOTTOM - 160, max: 3000 };
const altY = (m: number) => ALT.bottom - (m / ALT.max) * (ALT.bottom - ALT.top);
const AltitudeScale: React.FC<{ on: number; band: number; cabinDot: number; sevan: number; road: number; dx: number }> = ({ on, band, cabinDot, sevan, road, dx }) => {
  if (on <= 0) return null;
  const mark = (m: number, text: string, o: number, color = PAPER.ink) => (
    <div style={{ position: "absolute", left: ALT.x - 20, top: altY(m) - 2, opacity: o }}>
      <div style={{ position: "absolute", left: 0, width: 46, height: 5, background: color }} />
      <div style={{ position: "absolute", left: 60, top: -21, fontFamily: FONT, fontSize: 30, fontWeight: 800, color, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: on, transform: `translateX(${dx}px)` }}>
      <div style={{ position: "absolute", left: 40, top: ALT.top - 60, width: 410, height: ALT.bottom - ALT.top + 120, background: "#FFFFFFD9", borderRadius: 28, border: `4px solid ${PAPER.ink}` }} />
      <div style={{ position: "absolute", left: ALT.x, top: ALT.top, width: 6, height: ALT.bottom - ALT.top, background: PAPER.ink }} />
      <div style={{ position: "absolute", left: ALT.x - 30, top: altY(2400), width: 360, height: altY(1800) - altY(2400), background: PAPER.pink, opacity: 0.22 * band, borderRadius: 10 }} />
      {mark(2400, "մինչև մոտ 2400 մ", band, PAPER.pink)}
      {mark(1900, "Սևան՝ 1900 մ", sevan, PAPER.teal)}
      {mark(990, "Երևան՝ մոտ 990 մ", road, PAPER.ink)}
      {mark(865, "Զվարթնոց՝ 865 մ", 1 - road, PAPER.ink)}
      {cabinDot > 0 ? (
        <div style={{ position: "absolute", left: ALT.x - 14, top: altY(lerp(865, 2100, cabinDot)) - 17, width: 34, height: 34, borderRadius: 17, background: PAPER.pink, border: "4px solid #fff" }} />
      ) : null}
      {road > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${ALT.x + 30} ${altY(990)} C ${ALT.x + 200} ${altY(1100)}, ${ALT.x + 120} ${altY(1700)}, ${ALT.x + 330} ${altY(1900)}`} stroke={PAPER.ink} strokeWidth={8} fill="none" strokeDasharray="18 14" pathLength={1} strokeDashoffset={0} opacity={road} />
          <ellipse cx={ALT.x + 360} cy={altY(1900)} rx={60} ry={22} fill={PAPER.teal} opacity={road} />
        </svg>
      ) : null}
    </div>
  );
};

const BAR_W = 380;
const PressureBars: React.FC<{ out: number; inner: number; on: number }> = ({ out, inner, on }) => {
  const row = (text: string, v: number, color: string, y: number) => (
    <div style={{ position: "absolute", left: 60, top: y, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 170, textAlign: "right", fontFamily: FONT, fontSize: 32, fontWeight: 800, color }}>{text}</div>
      <div style={{ position: "relative", width: BAR_W, height: 36, borderRadius: 18, border: `4px solid ${PAPER.ink}`, background: "#fff" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (BAR_W - 8) * v, borderRadius: 14, background: color }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: on }}>
      <div style={{ position: "absolute", left: 246, top: OVERLAY_TOP + 4, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: PAPER.dim }}>օդի ճնշում</div>
      {row("դրսում", out, PAPER.dim, OVERLAY_TOP + 50)}
      {row("ականջում", inner, PAPER.teal, OVERLAY_TOP + 116)}
    </div>
  );
};

// a sealed snack bag: flat at the gate, puffed up at cabin pressure
const ChipsBag: React.FC<{ puff: number; on: number }> = ({ puff, on }) => {
  const w = 52 + 26 * puff;
  return (
    <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: "absolute", left: RAIL_X - 260, top: OVERLAY_TOP - 10, opacity: on }}>
      <path d={`M -60 -78 L 60 -78 Q ${w + 10} 0 60 78 L -60 78 Q ${-w - 10} 0 -60 -78 Z`} fill={PAPER.hi} stroke={PAPER.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -60 -78 L 60 -78 M -60 78 L 60 78" stroke={PAPER.ink} strokeWidth={10} strokeDasharray="8 6" />
      <circle cx={0} cy={0} r={22 + 6 * puff} fill="#F28C28" stroke={PAPER.ink} strokeWidth={5} />
    </svg>
  );
};

// an empty bottle capped up high: it crumples as the outside air thickens on the way down
const Bottle: React.FC<{ crush: number; on: number }> = ({ crush, on }) => {
  const waist = 34 - 22 * crush;
  return (
    <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: "absolute", left: RAIL_X - 260, top: OVERLAY_TOP - 10, opacity: on }}>
      <rect x={-16} y={-100} width={32} height={20} rx={4} fill={PAPER.teal} stroke={PAPER.ink} strokeWidth={5} />
      <path d={`M -16 -80 L 16 -80 L 34 -50 Q ${waist} 10 34 90 L -34 90 Q ${-waist} 10 -34 -50 Z`} fill="#DDF1FA" stroke={PAPER.ink} strokeWidth={6} strokeLinejoin="round" />
      {crush > 0.3 ? <path d={`M ${-waist + 4} -10 L ${waist - 4} 14 M ${-waist + 6} 30 L ${waist - 6} 44`} stroke={PAPER.dim} strokeWidth={4} opacity={crush} /> : null}
    </svg>
  );
};

export const PlaneEars: React.FC<SceneProps> = ({ S }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const T = times(S);
  const P = pressures(t, T);
  const cam = camAt(t, camKeys(T));
  const sway = t >= T.cut ? 0.5 * Math.sin(t * 0.3) : 0;
  const camPos: V3 = [cam.pos[0] + sway, cam.pos[1], cam.pos[2]];
  const view = { pos: camPos, look: cam.look, fov: cam.fov };

  const planeShot = t < T.cut || (t >= T.cabin.start && t < T.climb.start);
  // the takeaway leaves the ear for the altitude scale and the road to Sevan
  const earShot = !planeShot && t < T.take.start + 0.4;
  const earFade = 1 - ramp(t, T.take.start, 0.4);
  const pain = clamp01(-P.bulge * 1.3) * (t < T.pocket.start || (t >= T.descent.start && t < T.fix.start) ? 1 : 0);

  // plane paths: landing in the hook, climbing in the cabin beat
  const k = t < T.cut ? clamp01(t / Math.max(0.1, T.cut)) : ramp(t, T.cabin.start, T.cabin.end - T.cabin.start + 1.5);
  const planePos: V3 = t < T.cut ? [lerp(-3.5, 2.5, k), lerp(2.0, -1.4, k), 0] : [lerp(6.2, 10, k), lerp(-2.4, 2.8, k), -2];
  const pitch = t < T.cut ? 0.08 : 0.28;

  const label = (p: V3, text: string, on: number, color = PAPER.ink, dy = 0) => {
    const s = toScreen(p, view, width, CANVAS.height);
    return <Pill text={text} x={s.x} y={CANVAS.top + s.y + dy} on={on} color={color} size={32} />;
  };
  const inPocket = window01(t, T.pocket.start + 0.3, T.cabin.start, 0.3);
  const barFill = clamp01((P.out - P.inner) / 0.3); // the same difference that bends the drum
  // the two pressure bars under the ear: from the climb to the end of the descent
  const barsOn = window01(t, T.climb.start + 0.3, T.early.start, 0.4);
  const bagOn = window01(t, T.bag, T.descent.start, 0.3);
  const puff = clamp01((1 - P.out) / 0.3);
  const bottleOn = window01(t, T.bottle, T.early.start, 0.3);
  const crush = clamp01((P.out - 0.7) / 0.3);

  return (
    <>
      <ThreeCanvas width={width} height={CANVAS.height} style={{ position: "absolute", top: CANVAS.top, left: 0 }} flat gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.1, far: 400 }}>
        <CameraRig pos={camPos} look={cam.look} fov={cam.fov} />
        <PaperLights />
        {planeShot ? (
          <>
            <Ground />
            <Plane pos={planePos} pitch={pitch} />
          </>
        ) : null}
        {earShot && earFade > 0 ? <group scale={earFade}><Ear t={t} P={P} pain={pain} /></group> : null}
      </ThreeCanvas>

      {/* hook: the air pocket glows on «օդն» */}
      {earShot && t < T.pocket.start ? label(POCKET, "օդ", pop(t, T.air), PAPER.teal) : null}
      {/* pocket: the parts get their names */}
      {earShot ? (
        <>
          {label([DRUM_X - 0.6, 1.45, 0], "թմբկաթաղանթ", pop(t, T.pocket.start + 0.3) * inPocket, PAPER.pink)}
          {label([POCKET[0] + 1.9, 0.6, 0], "միջին ականջ", pop(t, T.pocket.start + 1.6) * inPocket, PAPER.teal)}
          {label([1.9, -1.9, 0], "խողովակ", pop(t, T.tubeWord) * inPocket, PAPER.teal)}
          {label([2.75, -5.2, 0], "կոկորդ", pop(t, T.tubeWord + 0.8) * inPocket, PAPER.ink)}
          {label([-3.0, -1.3, 0], "դրսի օդ", pop(t, T.pocket.start + 0.9) * inPocket, PAPER.dim)}
          {label([2.6, -3.0, 0], "կուլ", window01(t, T.swallow, T.swallow + 0.9, 0.15) + window01(t, T.yawn, T.yawn + 0.9, 0.15), PAPER.ink)}
          {label([-2.5, -1.5, 0], "թմբկաթաղանթը դուրս", window01(t, T.climb.start + 1.6, T.extra, 0.3), PAPER.pink)}
          {label([-2.5, -1.5, 0], "թմբկաթաղանթը ներս", window01(t, T.denser + 0.8, T.early.start, 0.3), "#D7263D")}
          {label([2.9, -3.0, 0], "սեղմված է", window01(t, T.valveWord, T.early.start, 0.3), PAPER.ink)}
        </>
      ) : null}

      <AltitudeScale
        on={Math.max(window01(t, T.cabin.start + 0.2, T.climb.start, 0.3), window01(t, T.take.start + 0.5, T.take.end + 0.5, 0.4))} // out before the end card's brain and button
        band={t < T.take.start ? ramp(t, T.band - 1.0, 0.6) : 0}
        cabinDot={t < T.take.start ? ramp(t, T.cabin.start + 0.4, 4) : 0}
        sevan={t < T.take.start ? ramp(t, T.sevan, 0.5) : ramp(t, T.sevanRoad, 0.5)}
        road={t >= T.take.start ? ramp(t, T.sevanRoad, 1.0) : 0}
        dx={t >= T.take.start ? 230 : 0}
      />

      {/* climb and descent: outside and middle-ear air as two bars; the longer bar pushes the drum */}
      {barsOn > 0 ? <PressureBars out={P.out} inner={P.inner} on={barsOn} /> : null}
      {bagOn > 0 ? <ChipsBag puff={puff} on={bagOn} /> : null}
      {bottleOn > 0 ? <Bottle crush={crush} on={bottleOn} /> : null}

      {/* early: the pressure difference grows; a swallow helps at the start and not at the end */}
      {window01(t, T.early.start, T.fix.start, 0.3) > 0 ? (
        <div style={{ position: "absolute", left: 90, top: OVERLAY_TOP + 70, width: 760, opacity: window01(t, T.early.start, T.fix.start, 0.3) }}>
          <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: PAPER.ink, marginBottom: 10 }}>ճնշումների տարբերություն</div>
          <div style={{ position: "relative", height: 40, borderRadius: 20, border: `4px solid ${PAPER.ink}`, background: "#fff" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${barFill * 100}%`, borderRadius: 16, background: "#D7263D" }} />
            <div style={{ position: "absolute", left: 10, top: 40, fontFamily: FONT, fontSize: 34, fontWeight: 800, color: PAPER.teal, opacity: ramp(t, T.soon, 0.4) }}>վաղ</div>
          </div>
        </div>
      ) : null}

      {/* fix: one pill per tip */}
      {["կուլ տալ", "հորանջել", "ծամոն", "շատ մեղմ փչել"].map((w, i) => (
        <Pill key={w} text={w} x={[230, 640, 230, 640][i]} y={OVERLAY_TOP + (i < 2 ? 70 : 160)} on={pop(t, T.tips[i]) * window01(t, T.fix.start, T.take.start, 0.3)} color={PAPER.teal} size={32} />
      ))}
    </>
  );
};

export const earCues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.cut - 0.35, name: "whoosh" },
    { t: T.swallow, name: "click" },
    { t: T.cabin.start - 0.35, name: "whoosh" },
    { t: T.climb.start - 0.35, name: "whoosh" },
    { t: T.extra + 0.9, name: "pop" },
    { t: T.bag, name: "pluck" },
    { t: T.bottle, name: "pluck" },
    ...T.tips.map((x): Cue => ({ t: x, name: "pluck" })),
  ];
};
