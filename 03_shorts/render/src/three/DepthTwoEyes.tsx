// depth_two_eyes: how two eyes give depth (03_shorts/depth_two_eyes, storyboard in its beats' `visual`). A head seen from
// above and in front looks at a finger; a pink sight line runs from the left eye and a teal one from the right, and they
// meet at the finger. The angle between them is drawn as an arc with its true value in degrees (eyes 6.2 cm apart), so
// "nearer = bigger angle" is something the viewer sees. Two "eye pictures" under the head show the finger jump as the
// eyes take turns. Later beats reuse the same head: a stereoscope card pair, a far mountain whose sight lines are almost
// parallel, a table seen from the side with one eye, and the two-pens test.
//
// Layout (kit3): the picture lives in CANVAS_TOP-CANVAS_BOTTOM; nothing that matters goes right of RAIL_X.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useVideoConfig } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, pop, ramp } from "../theme";
import type { SceneProps, Timeline } from "./ThreeShort";
import { CANVAS_BOTTOM, CANVAS_TOP, CameraRig, PAPER, PaperLights, RAIL_X, Rod, camAt, clamp01, toScreen, window01 } from "./kit3";
import type { CamKey, V3 } from "./kit3";

const CANVAS = { top: CANVAS_TOP, height: CANVAS_BOTTOM - CANVAS_TOP };
// the head faces +z, so its own left is +x (a camera in front sees the left eye on the screen's right)
const EYE_L: V3 = [0.32, 0.18, 0.84];
const EYE_R: V3 = [-0.32, 0.18, 0.84];
const CM_PER_UNIT = 6.2 / 0.64; // the eyes are 0.64 units apart = 6.2 cm
const MOUNTAIN_Z = 60;
const MOUNTAIN_TOP: V3 = [2, 12, MOUNTAIN_Z];
const PEN_Z = 2.3;
const INSET_Y = CANVAS.top + 650;

// all the times the scene uses, from the timeline (word cues move with the real voice)
const times = (S: Timeline) => ({
  hook: S.beat("hook"),
  closeL: S.at("hook", "փակիր"),
  closeR: S.at("hook", "մյուսը"),
  jump: S.at("hook", "ցատկում"),
  pauseEnd: S.slotEnd("hook", 0),
  angle: S.beat("angle"),
  brain: S.beat("brain"),
  angleWord: S.at("brain", "անկյուն"),
  nearer: S.at("brain", "մոտեցրու"),
  stereo: S.beat("stereo"),
  cardsOn: S.at("stereo", "ցույց"),
  cubeOn: S.at("stereo", "խորություն"),
  far: S.beat("far"),
  tags: [S.at("far", "չափը"), S.at("far", "ինչն"), S.at("far", "մշուշը")],
  one: S.beat("one_eye"),
  bothBack: S.at("one_eye", "Երկրորդ"),
  pens: S.beat("pens"),
  pensTry: S.at("pens", "փորձիր"),
  pensNow: S.at("pens", "Հիմա"),
  take: S.beat("takeaway"),
});
type Times = ReturnType<typeof times>;

// which eye is open at time t (1 open, 0 closed): the hook's test, then the silent pause swaps twice more, then the
// one-eye beat and the first half of the pens test
const eyes = (t: number, T: Times) => {
  let l = 1;
  let r = 1;
  if (t >= T.closeL && t < T.closeR) l = 0;
  if (t >= T.closeR && t < T.jump + 0.7) r = 0;
  const p0 = T.jump + 0.7;
  if (t >= p0 && t < T.pauseEnd) {
    const k = Math.floor((t - p0) / 0.55);
    if (k < 4) {
      if (k % 2 === 0) l = 0;
      else r = 0;
    }
  }
  if (t >= T.one.start + 0.3 && t < T.bothBack) l = 0;
  if (t >= T.pens.start + 0.3 && t < T.pensNow) l = 0;
  return { l, r };
};

const fingerZ = (t: number, T: Times) => lerp(3.2, 1.7, ramp(t, T.nearer, 1.4));
// the true angle between the two sight lines to a point straight ahead at depth z, in degrees
const angleDeg = (z: number) => (2 * Math.atan(EYE_L[0] / (z - EYE_L[2])) * 180) / Math.PI;

const Eye: React.FC<{ at: V3; open: number }> = ({ at, open }) => (
  <group position={at}>
    <mesh scale={[1, Math.max(0.12, open), 1]}>
      <sphereGeometry args={[0.15, 24, 16]} />
      <meshStandardMaterial color={open > 0.5 ? "#ffffff" : PAPER.skin} />
    </mesh>
    {open > 0.5 ? (
      <mesh position={[0, 0, 0.12]}>
        <sphereGeometry args={[0.065, 16, 12]} />
        <meshStandardMaterial color={PAPER.ink} />
      </mesh>
    ) : (
      <mesh position={[0, 0, 0.13]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.018, 0.2, 4, 8]} />
        <meshStandardMaterial color={PAPER.ink} />
      </mesh>
    )}
  </group>
);

const Head: React.FC<{ l: number; r: number }> = ({ l, r }) => (
  <group>
    <mesh scale={[0.92, 1.05, 0.95]}>
      <sphereGeometry args={[1, 48, 32]} />
      <meshStandardMaterial color={PAPER.skin} roughness={0.9} />
    </mesh>
    {/* hair: a cap on the back and top, so the face stays clear from the front and from above */}
    <mesh position={[0, 0.2, -0.12]} scale={[0.96, 0.98, 0.96]} rotation={[-0.5, 0, 0]}>
      <sphereGeometry args={[1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
      <meshStandardMaterial color="#8A6450" roughness={1} />
    </mesh>
    {/* nose */}
    <mesh position={[0, -0.08, 0.98]} rotation={[Math.PI / 2, 0, 0]}>
      <coneGeometry args={[0.12, 0.3, 16]} />
      <meshStandardMaterial color="#EDB58E" />
    </mesh>
    <Eye at={EYE_L} open={l} />
    <Eye at={EYE_R} open={r} />
  </group>
);

const Finger: React.FC<{ z: number; opacity: number }> = ({ z, opacity }) =>
  opacity <= 0 ? null : (
    <group position={[0, 0.0, z]} scale={1.25}>
      <mesh position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.085, 0.42, 6, 16]} />
        <meshStandardMaterial color="#F0B48A" transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <mesh position={[0, -0.28, 0.02]}>
        <boxGeometry args={[0.36, 0.42, 0.3]} />
        <meshStandardMaterial color="#F0B48A" transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );

// the cube the brain builds, and how each eye would see it: its visible edges projected from that eye onto the card plane
// (Wheatstone 1838: one perspective drawing per eye; the same flat square shifted sideways would not make a cube)
const CARD_Z = 1.7;
const CUBE_AT = new THREE.Vector3(0, 0.3, 3.6);
const CUBE_SIZE = 0.85;
const cubeTurn = (t: number) => new THREE.Euler(0.5, t * 0.6, 0.2);
const cubeDrawing = (eyeAt: V3, t: number): [V3, V3][] => {
  const turn = new THREE.Quaternion().setFromEuler(cubeTurn(t));
  const eye = new THREE.Vector3(...eyeAt);
  const place = (v: THREE.Vector3) => v.multiplyScalar(CUBE_SIZE / 2).applyQuaternion(turn).add(CUBE_AT);
  const axis = (i: number, s: number) => new THREE.Vector3().setComponent(i, s);
  const seen = (i: number, s: number) => axis(i, s).applyQuaternion(turn).dot(eye.clone().sub(place(axis(i, s)))) > 0;
  const onCard = (p: THREE.Vector3): V3 => {
    const k = (CARD_Z - eye.z) / (p.z - eye.z);
    return [lerp(eye.x, p.x, k), lerp(eye.y, p.y, k), CARD_Z - 0.015];
  };
  const edges: [V3, V3][] = [];
  for (const i of [0, 1, 2]) {
    const [j, k] = [(i + 1) % 3, (i + 2) % 3];
    for (const u of [-1, 1]) {
      for (const v of [-1, 1]) {
        if (!seen(j, u) && !seen(k, v)) continue; // an edge between two hidden faces
        const end = (s: number) => onCard(place(axis(i, s).setComponent(j, u).setComponent(k, v)));
        edges.push([end(-1), end(1)]);
      }
    }
  }
  return edges;
};

// the stereoscope: one card per eye, a divider between them, and the cube the brain builds from them
const Stereo: React.FC<{ cards: number; cube: number; t: number }> = ({ cards, cube, t }) =>
  cards <= 0 ? null : (
    <group>
      {([[0.27, PAPER.pink, EYE_L], [-0.27, PAPER.teal, EYE_R]] as const).map(([x, c, eye]) => (
        <group key={x}>
          {/* the shots look at the cards from behind the head, so the coloured frame sits behind the white face */}
          <mesh position={[x, 0.2, CARD_Z + 0.005]}>
            <planeGeometry args={[0.53, 0.56]} />
            <meshStandardMaterial color={c} transparent opacity={cards} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[x, 0.2, CARD_Z]}>
            <planeGeometry args={[0.48, 0.5]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={cards} side={THREE.DoubleSide} />
          </mesh>
          {/* the same cube on both cards, each as its own eye sees it */}
          {cubeDrawing(eye, t).map(([a, b], i) => <Rod key={i} a={a} b={b} color={c} r={0.009} opacity={cards} />)}
        </group>
      ))}
      <mesh position={[0, 0.2, 1.3]}>
        <boxGeometry args={[0.025, 0.56, 0.8]} />
        <meshStandardMaterial color={PAPER.ink} transparent opacity={cards} />
      </mesh>
      {cube > 0 ? (
        <mesh position={CUBE_AT} scale={cube * CUBE_SIZE} rotation={cubeTurn(t)}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={PAPER.brush} />
        </mesh>
      ) : null}
    </group>
  );

// a far, two-peaked mountain (Ararat-like silhouette, not a model of it), hazier as `haze` grows; a near tree and a far
// tree of the same size show the size cue
const Mountain: React.FC<{ on: number; haze: number }> = ({ on, haze }) => {
  if (on <= 0) return null;
  const hazy = (c: string) => `#${new THREE.Color(c).lerp(new THREE.Color(PAPER.bg), haze * 0.65).getHexString()}`;
  return (
    <group scale={on}>
      <group position={[2, -2, MOUNTAIN_Z]}>
        <mesh position={[0, 7, 0]}>
          <coneGeometry args={[14, 18, 48]} />
          <meshStandardMaterial color={hazy("#8E9DB0")} roughness={1} />
        </mesh>
        <mesh position={[0, 14.5, 0]}>
          <coneGeometry args={[4.8, 3.6, 48]} />
          <meshStandardMaterial color={hazy("#ffffff")} roughness={1} />
        </mesh>
        {/* Sis, the small peak: left of Masis, as from Yerevan (+x is the left of this camera) */}
        <mesh position={[15, 3.5, 4]}>
          <coneGeometry args={[8, 11, 48]} />
          <meshStandardMaterial color={hazy("#A3B0C0")} roughness={1} />
        </mesh>
      </group>
      {([[-3.2, 9], [5.5, 26]] as const).map(([x, z]) => (
        <group key={z} position={[x, -2, z]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 1.2, 12]} />
            <meshStandardMaterial color="#8A6450" />
          </mesh>
          <mesh position={[0, 2.0, 0]}>
            <coneGeometry args={[0.9, 2.2, 20]} />
            <meshStandardMaterial color={PAPER.teal} />
          </mesh>
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 30]}>
        <planeGeometry args={[120, 70]} />
        <meshStandardMaterial color="#E6F4EE" />
      </mesh>
    </group>
  );
};

const Table: React.FC<{ on: number }> = ({ on }) =>
  on <= 0 ? null : (
    <group position={[0, -1.15, 2.6]} scale={on}>
      <mesh>
        <boxGeometry args={[1.8, 0.12, 2.6]} />
        <meshStandardMaterial color="#D9B48F" />
      </mesh>
      <mesh position={[0.1, 0.32, -0.35]}>
        <cylinderGeometry args={[0.22, 0.18, 0.5, 32]} />
        <meshStandardMaterial color={PAPER.pink} />
      </mesh>
      <mesh position={[-0.2, 0.13, 0.55]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.6, 0.16, 0.8]} />
        <meshStandardMaterial color={PAPER.teal} />
      </mesh>
    </group>
  );

// a pen with its tip at `tip`; `up` true points the tip up (the pen held from below)
const Pen: React.FC<{ tip: V3; up: boolean; color: string; on: number }> = ({ tip, up, color, on }) =>
  on <= 0 ? null : (
    <group position={tip} rotation={[0, 0, up ? Math.PI : 0]}>
      {/* turned over: a cone's apex is at +y, and the pen's tip is this group's origin */}
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.07, 0.24, 16]} />
        <meshStandardMaterial color={PAPER.ink} transparent opacity={on} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1.25, 16]} />
        <meshStandardMaterial color={color} transparent opacity={on} />
      </mesh>
    </group>
  );

// the pens test: two tries. With one eye the top pen comes down 3.5 cm in front of the bottom one and misses; with
// both eyes the tips meet.
const pens = (t: number, T: Times) => {
  const try1 = ramp(t, T.pensTry + 0.6, 1.6);
  const try2 = ramp(t, T.pensNow + 0.2, 0.9); // done before the beat ends, so the touch is seen
  const second = t >= T.pensNow + 0.2;
  const k = second ? try2 : try1;
  const miss = second ? 0 : 0.36;
  const gap = lerp(1.2, 0, k);
  return {
    top: [0, -0.1 + gap / 2, PEN_Z + miss * k] as V3,
    bottom: [0, -0.1 - gap / 2, PEN_Z] as V3,
    met: second && k >= 0.999,
  };
};

// the camera path, one key per shot (framing checked with stills: the head and the finger in the top two thirds of
// the canvas, the eye pictures below, nothing that matters right of RAIL_X)
const OVER: CamKey = { at: 0, pos: [0.5, 7.5, 5.0], look: [0, 0.05, 1.85], fov: 36 };
const camKeys = (T: Times): CamKey[] => [
  OVER,
  { at: T.angle.start, dur: 1.4, pos: [0.3, 4.6, 4.8], look: [0, 0.1, 1.5], fov: 38 },
  { at: T.brain.start, dur: 1.4, pos: OVER.pos, look: OVER.look, fov: OVER.fov },
  { at: T.stereo.start, dur: 1.4, pos: [0, 5.5, -3.5], look: [0, 0.35, 2.4], fov: 27 },
  { at: T.far.start, dur: 1.8, pos: [0.6, 2.4, -5.5], look: [1.0, 3.2, 40], fov: 48 },
  { at: T.one.start, dur: 1.6, pos: [-7.0, 1.6, 1.9], look: [0, -0.3, 1.6], fov: 38 },
  { at: T.take.start, dur: 1.6, pos: OVER.pos, look: OVER.look, fov: OVER.fov },
];

// one eye's picture: a striped background with the finger in front of it, shifted by that eye's angle to the finger
const EyePicture: React.FC<{ x: number; y: number; eye: V3; fz: number; color: string; label: string; closed: number; opacity: number; ghost?: V3; ghostColor?: string }> = ({ x, y, eye, fz, color, label, closed, opacity, ghost, ghostColor }) => {
  const W = 360;
  const H = 200;
  const px = 380; // pixels per radian
  // the picture's left is the head's left (+x), so a point toward -x shows right of centre
  const angle = (e: V3) => Math.atan2(e[0], fz - e[2]);
  const bgShift = Math.atan2(eye[0], 7 - eye[2]) * px;
  const fingerAt = (a: number, c: string, o: number) => (
    <div style={{ position: "absolute", left: W / 2 - 22 + a * px, top: 44, width: 44, height: H, borderRadius: 22, background: PAPER.skin, border: `4px solid ${c}`, opacity: o }} />
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, opacity, borderRadius: 26, overflow: "hidden", border: `6px solid ${color}`, background: "#FFFDF9" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${bgShift}px)` }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: -220 + i * 50, top: 0, width: 50, height: H, background: i % 2 ? "#F1E4D4" : "#E6F4EE" }} />
        ))}
      </div>
      {ghost ? fingerAt(angle(ghost), ghostColor ?? PAPER.ink, 0.9) : null}
      {fingerAt(angle(eye), ghost ? color : "#E3A983", 1)}
      <div style={{ position: "absolute", left: 14, top: 6, fontFamily: FONT, fontSize: 30, fontWeight: 800, color }}>{label}</div>
      {/* a closed eye sees nothing: a soft grey sheet with a closed-eye mark */}
      <div style={{ position: "absolute", inset: 0, background: "#ECE6DF", opacity: closed, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <svg width={120} height={50} viewBox="-60 -20 120 50">
          <path d="M -46 -6 Q 0 26 46 -6" fill="none" stroke={PAPER.dim} strokeWidth={7} strokeLinecap="round" />
          {[-28, 0, 28].map((dx) => <line key={dx} x1={dx} y1={dx === 0 ? 10 : 5} x2={dx * 1.3} y2={dx === 0 ? 24 : 17} stroke={PAPER.dim} strokeWidth={6} strokeLinecap="round" />)}
        </svg>
        <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: PAPER.dim }}>փակ</div>
      </div>
    </div>
  );
};

const Tag: React.FC<{ text: string; x: number; y: number; on: number; color?: string; size?: number }> = ({ text, x, y, on, color = PAPER.ink, size = 40 }) =>
  on <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(on, 1.1)})`, opacity: clamp01(on * 2), fontFamily: FONT, fontSize: size, fontWeight: 800, color, background: "#ffffff", border: `4px solid ${color}`, borderRadius: 18, padding: "6px 20px", whiteSpace: "nowrap" }}>{text}</div>
  );

type P2 = { x: number; y: number };
// the angle between the two sight lines where they meet (screen coordinates), with its value in a tag beside it
const AngleArc: React.FC<{ at: P2; a: P2; b: P2; deg: number; on: number }> = ({ at, a, b, deg, on }) => {
  if (on <= 0) return null;
  const R = 80;
  const a0 = Math.atan2(a.y - at.y, a.x - at.x);
  const a1 = Math.atan2(b.y - at.y, b.x - at.x);
  const p0 = { x: at.x + R * Math.cos(a0), y: at.y + R * Math.sin(a0) };
  const p1 = { x: at.x + R * Math.cos(a1), y: at.y + R * Math.sin(a1) };
  const cross = (a.x - at.x) * (b.y - at.y) - (a.y - at.y) * (b.x - at.x);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: on }}>
        <path d={`M ${p0.x} ${p0.y} A ${R} ${R} 0 0 ${cross > 0 ? 1 : 0} ${p1.x} ${p1.y}`} fill="none" stroke={PAPER.ink} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Tag text={`${Math.round(deg)}°`} x={Math.min(at.x + 190, RAIL_X - 90)} y={at.y - 70} on={on} color={PAPER.ink} size={40} />
    </>
  );
};

export const DepthTwoEyes: React.FC<SceneProps> = ({ S }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const T = times(S);
  const { l, r } = eyes(t, T);
  const cam = camAt(t, camKeys(T));
  const fz = fingerZ(t, T);
  const finger: V3 = [0, 0.18, fz];
  const scr = (p: V3): P2 => {
    const s = toScreen(p, cam, width, CANVAS.height);
    return { x: s.x, y: CANVAS.top + s.y };
  };

  const inStereo = window01(t, T.stereo.start, T.far.start, 0.4);
  const inFar = window01(t, T.far.start + 0.4, T.one.start, 0.5);
  const inOne = window01(t, T.one.start + 0.2, T.pens.start, 0.4);
  const inPens = window01(t, T.pens.start + 0.2, T.take.start, 0.4);
  // in the takeaway the finger comes back only once the camera is back in front, not during the swing from the side
  const fingerOn = (1 - Math.max(inStereo, inFar, inOne, inPens)) * (t >= T.take.start - 0.5 ? ramp(t, T.take.start + 1.3, 0.4) : 1);

  // sight lines: to the finger; in the far beat, toward the mountain top; in the one-eye beat, to the mug; in the
  // pens test, to the meeting point
  const P = pens(t, T);
  const target: V3 = inFar > 0.5 ? MOUNTAIN_TOP : inOne > 0.5 ? [0.1, -0.6, 2.25] : inPens > 0.5 ? [0, -0.1, PEN_Z] : finger;
  const linesOn = (inStereo > 0.5 ? 0 : 1) * (t >= T.take.start - 0.5 ? fingerOn : 1);
  // the far lines stop a quarter of the way so they read as two lines, not one
  const lineEnd = (e: V3): V3 => (inFar > 0.5 ? [lerp(e[0], target[0], 0.25), lerp(e[1], target[1], 0.25), lerp(e[2], target[2], 0.25)] : target);

  // the angle arc at the finger: from "angle" in the brain beat to the end of the brain beat
  const arcOn = window01(t, T.angleWord - 0.3, T.stereo.start, 0.3) * fingerOn;
  const farAngle = window01(t, T.far.start + 1.6, T.one.start, 0.4);

  // eye pictures under the head: hook (from the first close) to the end of the brain beat; in the brain beat the left
  // picture shows both fingers at once (the brain's comparison) and the right one fades
  const picOn = window01(t, T.closeL - 0.2, T.stereo.start, 0.35);
  const merge = ramp(t, T.brain.start + 0.4, 1.0);
  const gapLabel = ramp(t, T.brain.start + 1.4, 0.4) * picOn;
  const ruler = window01(t, T.angle.start + 0.8, T.brain.start, 0.4);
  const fs = scr(finger);
  // the takeaway word: in after the camera settles, out before the end card's brain and heart come in
  const word = ramp(t, T.take.start + 1.2, 0.8) * (1 - ramp(t, T.take.end + 0.1, 0.4));
  const penAt = scr([0, 0.9, PEN_Z]);

  return (
    <>
      <ThreeCanvas width={width} height={CANVAS.height} style={{ position: "absolute", top: CANVAS.top, left: 0 }} flat gl={{ antialias: true, alpha: true }} camera={{ fov: 42, near: 0.1, far: 400 }}>
        <CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
        <PaperLights />
        <Head l={l} r={r} />
        <Finger z={fz} opacity={fingerOn} />
        <Rod a={EYE_L} b={lineEnd(EYE_L)} color={PAPER.pink} r={0.03} opacity={l * linesOn} />
        <Rod a={EYE_R} b={lineEnd(EYE_R)} color={PAPER.teal} r={0.03} opacity={r * linesOn} />
        {ruler > 0 ? <Rod a={[EYE_L[0], EYE_L[1] + 0.32, EYE_L[2] + 0.1]} b={[EYE_R[0], EYE_R[1] + 0.32, EYE_R[2] + 0.1]} color={PAPER.ink} r={0.03} opacity={ruler} /> : null}
        <Stereo cards={inStereo * ramp(t, T.cardsOn, 0.6)} cube={pop(t, T.cubeOn) * inStereo} t={t} />
        <Mountain on={inFar} haze={ramp(t, T.tags[2], 0.8)} />
        <Table on={inOne} />
        {inOne > 0 ? (
          <mesh position={[0, -0.5, 1.9]}>
            <sphereGeometry args={[0.7, 32, 24]} />
            <meshStandardMaterial color={PAPER.hi} transparent opacity={0.22 * ramp(t, T.bothBack + 0.4, 0.8) * inOne} depthWrite={false} />
          </mesh>
        ) : null}
        <Pen tip={P.top} up={false} color={PAPER.pink} on={inPens} />
        <Pen tip={P.bottom} up color={PAPER.teal} on={inPens} />
      </ThreeCanvas>

      <AngleArc at={fs} a={scr(EYE_L)} b={scr(EYE_R)} deg={angleDeg(fz)} on={arcOn} />
      <Tag text={`${Math.round((fz - EYE_L[2]) * CM_PER_UNIT)} սմ հեռու`} x={Math.max(170, fs.x - 230)} y={fs.y - 70} on={arcOn} color={PAPER.dim} size={34} />
      <Tag text="ընկալվող խորանարդ" x={scr([0, 0.3, 3.6]).x} y={scr([0, 0.3, 3.6]).y - 150} on={pop(t, T.cubeOn + 0.3) * inStereo} color={PAPER.teal} size={36} />
      <Tag text="անկյուն ≈ 0°" x={460} y={CANVAS.top + 140} on={farAngle} color={PAPER.ink} size={40} />

      {picOn > 0 ? (
        <>
          {/* each picture sits under its eye as the front camera shows it: the right eye on the left */}
          <EyePicture x={60} y={INSET_Y} eye={EYE_R} fz={fz} color={PAPER.teal} label="աջ աչք" closed={1 - r} opacity={picOn} ghost={merge > 0.5 ? EYE_L : undefined} ghostColor={PAPER.pink} />
          <EyePicture x={RAIL_X - 372} y={INSET_Y} eye={EYE_L} fz={fz} color={PAPER.pink} label="ձախ աչք" closed={1 - l} opacity={picOn * (1 - merge)} />
          <Tag text="տարբերություն" x={RAIL_X - 200} y={INSET_Y + 106} on={gapLabel} color={PAPER.ink} size={36} />
        </>
      ) : null}
      {["չափ", "ծածկում", "մշուշ"].map((w, i) => (
        <Tag key={w} text={w} x={200 + i * 260} y={CANVAS.top + 770} on={pop(t, T.tags[i]) * inFar} color={PAPER.teal} />
      ))}
      <Tag text="օրինակ՝ վրիպում" x={Math.min(penAt.x + 210, RAIL_X - 170)} y={penAt.y - 30} on={window01(t, T.pensTry + 2.2, T.pensNow, 0.2) * inPens} color={PAPER.pink} size={36} />
      <Tag text="դիպավ" x={Math.min(penAt.x + 190, RAIL_X - 110)} y={penAt.y - 30} on={(P.met ? 1 : 0) * inPens} color={PAPER.teal} size={36} />
      <div style={{ position: "absolute", left: 0, width, top: CANVAS.top + 600, textAlign: "center", fontFamily: FONT, fontSize: 110, fontWeight: 900, color: PAPER.ink, opacity: word, transform: `translateY(${(1 - ramp(t, T.take.start + 1.2, 1.0)) * 60}px)`, textShadow: `0 8px 0 ${PAPER.brush}, 0 16px 0 ${PAPER.teal}` }}>
        խորություն
      </div>
    </>
  );
};

export const depthCues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.closeL, name: "click" },
    { t: T.closeR, name: "click" },
    { t: T.cubeOn, name: "pop" },
    { t: T.far.start + 0.2, name: "whoosh" },
    ...T.tags.map((x): Cue => ({ t: x, name: "pluck" })),
    { t: T.pensNow + 1.1, name: "click" },
    { t: T.take.start + 1.2, name: "chime" },
  ];
};
