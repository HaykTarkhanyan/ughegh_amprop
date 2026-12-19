// depth_two_eyes: how two eyes give depth (03_shorts/depth_two_eyes, storyboard in its beats' `visual`). A head with two
// eyes looks at a finger; a pink sight line runs from the left eye and a teal one from the right, through the finger,
// to a striped wall behind it, where they land apart: that gap is the disparity. Two "eye pictures" under the scene
// show the finger jump as the eyes take turns. Later beats reuse the same head: a stereoscope card pair, a far
// mountain whose sight lines are almost parallel, a table seen with one eye.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useVideoConfig } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, pop, ramp } from "../theme";
import type { SceneProps, Timeline } from "./ThreeShort";
import { CameraRig, PAPER, PaperLights, Rod, camAt, window01 } from "./kit3";
import type { CamKey, V3 } from "./kit3";

const CANVAS = { top: 290, height: 600 };
const EYE_L: V3 = [-0.32, 0.18, 0.84];
const EYE_R: V3 = [0.32, 0.18, 0.84];
const WALL_Z = 7;
const MOUNTAIN_Z = 60;

// all the times the scene uses, from the timeline (word cues move with the real voice)
const times = (S: Timeline) => {
  const hook = S.beat("hook");
  const far = S.beat("far");
  const one = S.beat("one_eye");
  return {
    hook,
    closeL: S.at("hook", "փակիր"),
    closeR: S.at("hook", "մյուսը"),
    jump: S.at("hook", "ցատկում"),
    pauseEnd: S.slotEnd("hook", 0),
    angle: S.beat("angle"),
    brain: S.beat("brain"),
    nearer: S.at("brain", "մոտեցրու"),
    stereo: S.beat("stereo"),
    cardsOn: S.at("stereo", "ցույց"),
    cubeOn: S.at("stereo", "խորություն"),
    far,
    tags: [S.at("far", "չափը"), S.at("far", "ինչն"), S.at("far", "մշուշը")],
    one,
    bothBack: S.at("one_eye", "Երկրորդ"),
    take: S.beat("takeaway"),
  };
};

// which eye is open at time t (1 open, 0 closed): the hook's test, then the silent pause swaps twice more, then the
// one-eye beat
const eyes = (t: number, T: ReturnType<typeof times>) => {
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
  return { l, r };
};

const fingerZ = (t: number, T: ReturnType<typeof times>) => lerp(3.2, 1.7, ramp(t, T.nearer, 1.4));

// where the line from eye e through point p meets the plane z = zw
const project = (e: V3, p: V3, zw: number): V3 => {
  const k = (zw - e[2]) / (p[2] - e[2]);
  return [e[0] + (p[0] - e[0]) * k, e[1] + (p[1] - e[1]) * k, zw];
};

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
    {/* hair */}
    <mesh position={[0, 0.18, -0.08]} scale={[0.97, 1.0, 0.98]}>
      <sphereGeometry args={[1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      <meshStandardMaterial color="#6B4A3A" roughness={1} />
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
    <group position={[0, 0.0, z]}>
      <mesh position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.085, 0.42, 6, 16]} />
        <meshStandardMaterial color={PAPER.skin} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <mesh position={[0, -0.28, 0.02]}>
        <boxGeometry args={[0.36, 0.42, 0.3]} />
        <meshStandardMaterial color={PAPER.skin} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );

// the striped wall behind the finger, with the two landing dots
const Wall: React.FC<{ opacity: number; dl: V3; dr: V3; showL: number; showR: number }> = ({ opacity, dl, dr, showL, showR }) =>
  opacity <= 0 ? null : (
    <group>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-6 + i, 0.2, WALL_Z]}>
          <planeGeometry args={[1, 3.2]} />
          <meshStandardMaterial color={i % 2 ? "#F1E4D4" : "#E6F4EE"} transparent opacity={opacity} side={2} />
        </mesh>
      ))}
      {showL > 0 ? (
        <mesh position={[dl[0], dl[1], WALL_Z - 0.02]}>
          <circleGeometry args={[0.16, 32]} />
          <meshStandardMaterial color={PAPER.pink} transparent opacity={opacity * showL} side={2} />
        </mesh>
      ) : null}
      {showR > 0 ? (
        <mesh position={[dr[0], dr[1], WALL_Z - 0.03]}>
          <circleGeometry args={[0.16, 32]} />
          <meshStandardMaterial color={PAPER.teal} transparent opacity={opacity * showR} side={2} />
        </mesh>
      ) : null}
    </group>
  );

// the stereoscope: one card per eye, a divider between them, and the cube the brain builds from them
const Stereo: React.FC<{ cards: number; cube: number; t: number }> = ({ cards, cube, t }) =>
  cards <= 0 ? null : (
    <group>
      {([[-0.32, PAPER.pink], [0.32, PAPER.teal]] as const).map(([x, c]) => (
        <group key={x} position={[x, 0.18, 1.55]}>
          <mesh position={[0, 0, -0.005]}>
            <planeGeometry args={[0.63, 0.5]} />
            <meshStandardMaterial color={c} transparent opacity={cards} side={2} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.55, 0.42]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={cards} side={2} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <ringGeometry args={[0.15, 0.17, 4, 1, Math.PI / 4]} />
            <meshStandardMaterial color={c} transparent opacity={cards} side={2} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.18, 1.3]}>
        <boxGeometry args={[0.02, 0.5, 0.9]} />
        <meshStandardMaterial color={PAPER.ink} transparent opacity={cards} />
      </mesh>
      {cube > 0 ? (
        <mesh position={[0, 0.35, 3.0]} scale={cube * 0.7} rotation={[0.5, t * 0.6, 0.2]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={PAPER.brush} />
        </mesh>
      ) : null}
    </group>
  );

// a far, two-peaked mountain (Ararat-like silhouette, not a model of it), hazier as `haze` grows
const Mountain: React.FC<{ on: number; haze: number }> = ({ on, haze }) => {
  if (on <= 0) return null;
  const hazy = (c: string) => `#${new THREE.Color(c).lerp(new THREE.Color(PAPER.bg), haze * 0.6).getHexString()}`;
  const big = hazy("#8E9DB0");
  const small = hazy("#A3B0C0");
  return (
    <group position={[2, -2, MOUNTAIN_Z]} scale={on}>
      <mesh position={[0, 7, 0]}>
        <coneGeometry args={[14, 18, 48]} />
        <meshStandardMaterial color={big} roughness={1} />
      </mesh>
      <mesh position={[0, 14.5, 0]}>
        <coneGeometry args={[4.8, 3.6, 48]} />
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </mesh>
      <mesh position={[-15, 3.5, 4]}>
        <coneGeometry args={[8, 11, 48]} />
        <meshStandardMaterial color={small} roughness={1} />
      </mesh>
    </group>
  );
};

const Table: React.FC<{ on: number }> = ({ on }) =>
  on <= 0 ? null : (
    <group position={[0, -1.15, 2.6]} scale={on}>
      <mesh>
        <boxGeometry args={[3.2, 0.12, 1.8]} />
        <meshStandardMaterial color="#D9B48F" />
      </mesh>
      <mesh position={[-0.6, 0.32, 0.1]}>
        <cylinderGeometry args={[0.22, 0.18, 0.5, 32]} />
        <meshStandardMaterial color={PAPER.pink} />
      </mesh>
      <mesh position={[0.7, 0.13, -0.2]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.8, 0.16, 0.6]} />
        <meshStandardMaterial color={PAPER.teal} />
      </mesh>
    </group>
  );

// the camera path, one key per shot
const camKeys = (T: ReturnType<typeof times>): CamKey[] => [
  { at: 0, pos: [5.2, 3.8, 1.0], look: [0, 0, 3.0], fov: 44 },
  { at: T.angle.start - 0.2, dur: 1.4, pos: [2.2, 1.4, 4.6], look: [0, 0.2, 0.6], fov: 40 },
  { at: T.brain.start, dur: 1.4, pos: [4.6, 6.0, -1.6], look: [0, 0, 2.6], fov: 42 },
  { at: T.stereo.start, dur: 1.4, pos: [3.2, 2.0, 5.4], look: [0, 0.2, 1.6], fov: 40 },
  { at: T.far.start, dur: 1.8, pos: [1.5, 3.2, -9], look: [0.5, 2.2, 30], fov: 46 },
  { at: T.one.start, dur: 1.6, pos: [-3.4, 2.4, 0.0], look: [0, -0.7, 2.6], fov: 42 },
  { at: T.take.start, dur: 1.6, pos: [5.2, 3.8, 1.0], look: [0, 0, 3.0], fov: 44 },
];

// one eye's picture: a strip of the wall with the finger in front of it, shifted by that eye's angle to the finger
const EyePicture: React.FC<{ x: number; y: number; eye: V3; fz: number; color: string; label: string; closed: number; opacity: number; bg?: number; right?: boolean }> = ({ x, y, eye, fz, color, label, closed, opacity, bg = 1, right = false }) => {
  const W = 400;
  const H = 210;
  const angle = Math.atan2(0 - eye[0], fz - eye[2]);
  const wallAngle = Math.atan2(0 - eye[0], WALL_Z - eye[2]);
  const px = 380; // pixels per radian
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, opacity, borderRadius: 26, overflow: "hidden", border: `6px solid ${color}`, background: `rgba(255,253,249,${bg})` }}>
      <div style={{ position: "absolute", inset: 0, opacity: bg, transform: `translateX(${wallAngle * px}px)` }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: -200 + i * 50, top: 0, width: 50, height: H, background: i % 2 ? "#F1E4D4" : "#E6F4EE" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: W / 2 - 22 + angle * px, top: 36, width: 44, height: H, borderRadius: 22, background: PAPER.skin, border: `4px solid #E3A983` }} />
      <div style={{ position: "absolute", ...(right ? { right: 14 } : { left: 14 }), top: 10, fontFamily: FONT, fontSize: 30, fontWeight: 800, color }}>{label}</div>
      <div style={{ position: "absolute", inset: 0, background: PAPER.ink, opacity: closed * 0.85 }} />
    </div>
  );
};

const Tag: React.FC<{ text: string; x: number; y: number; on: number; color?: string }> = ({ text, x, y, on, color = PAPER.ink }) =>
  on <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${on})`, fontFamily: FONT, fontSize: 40, fontWeight: 800, color, background: "#ffffff", border: `4px solid ${color}`, borderRadius: 18, padding: "6px 20px", whiteSpace: "nowrap" }}>{text}</div>
  );

export const DepthTwoEyes: React.FC<SceneProps> = ({ S }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const T = times(S);
  const { l, r } = eyes(t, T);
  const cam = camAt(t, camKeys(T));
  const fz = fingerZ(t, T);
  const finger: V3 = [0, 0.18, fz];

  const inStereo = window01(t, T.stereo.start, T.far.start, 0.4);
  const inFar = window01(t, T.far.start + 0.4, T.one.start, 0.5);
  const inOne = window01(t, T.one.start + 0.2, T.take.start, 0.4);
  const fingerOn = 1 - Math.max(inStereo, inFar, inOne);
  const wallOn = fingerOn * (1 - window01(t, T.take.start + 0.8, 1e9, 0.8));

  // sight lines: to the finger and on to the wall; in the far beat, to the mountain
  const target: V3 = inFar > 0.5 ? [2, 8, MOUNTAIN_Z] : inOne > 0.5 ? [-0.6, -0.8, 2.7] : finger;
  const endZ = inFar > 0.5 ? MOUNTAIN_Z : inOne > 0.5 ? 2.7 : WALL_Z;
  const dl = project(EYE_L, target, endZ);
  const dr = project(EYE_R, target, endZ);
  const linesOn = inStereo > 0.5 ? 0 : 1;

  // eye pictures under the scene: hook (from the first close) to the end of the brain beat
  const picOn = window01(t, T.closeL - 0.2, T.stereo.start, 0.35);
  const merge = ramp(t, T.brain.start + 0.3, 1.2);
  const gapLabel = ramp(t, T.brain.start + 1.4, 0.4) * picOn;
  const ruler = window01(t, T.angle.start + 0.8, T.brain.start, 0.4);

  return (
    <>
      <ThreeCanvas width={width} height={CANVAS.height} style={{ position: "absolute", top: CANVAS.top, left: 0 }} flat gl={{ antialias: true, alpha: true }} camera={{ fov: 42, near: 0.1, far: 400 }}>
        <CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
        <PaperLights />
        <Head l={l} r={r} />
        <Finger z={fz} opacity={fingerOn} />
        <Wall opacity={wallOn} dl={dl} dr={dr} showL={l} showR={r} />
        <Rod a={EYE_L} b={dl} color={PAPER.pink} r={0.025} opacity={l * linesOn} />
        <Rod a={EYE_R} b={dr} color={PAPER.teal} r={0.025} opacity={r * linesOn} />
        {ruler > 0 ? <Rod a={[EYE_L[0], EYE_L[1] + 0.32, EYE_L[2]]} b={[EYE_R[0], EYE_R[1] + 0.32, EYE_R[2]]} color={PAPER.ink} r={0.03} opacity={ruler} /> : null}
        <Stereo cards={inStereo * ramp(t, T.cardsOn, 0.6)} cube={pop(t, T.cubeOn) * inStereo} t={t} />
        <Mountain on={inFar} haze={ramp(t, T.tags[2], 0.8)} />
        <Table on={inOne} />
        {inOne > 0 ? (
          <mesh position={[0.2, -0.4, 1.7]}>
            <sphereGeometry args={[0.9, 32, 24]} />
            <meshStandardMaterial color={PAPER.hi} transparent opacity={0.28 * ramp(t, T.bothBack + 0.4, 0.8) * inOne} />
          </mesh>
        ) : null}
      </ThreeCanvas>

      {picOn > 0 ? (
        <>
          <EyePicture x={lerp(70, 340, merge)} y={900} eye={EYE_L} fz={fz} color={PAPER.pink} label="ձախ աչք" closed={1 - l} opacity={picOn} />
          <EyePicture x={lerp(610, 340, merge)} y={900} eye={EYE_R} fz={fz} color={PAPER.teal} label="աջ աչք" closed={1 - r} opacity={picOn} bg={1 - merge} right />
          <Tag text="տարբերություն" x={540} y={1140} on={gapLabel} color={PAPER.ink} />
        </>
      ) : null}
      <Tag text="նկարազարդում" x={880} y={880} on={inStereo * 0.9} color={PAPER.dim} />
      {["չափ", "ծածկում", "մշուշ"].map((w, i) => (
        <Tag key={w} text={w} x={250 + i * 290} y={940} on={pop(t, T.tags[i]) * inFar} color={PAPER.teal} />
      ))}
      <div style={{ position: "absolute", left: 0, width, top: 960, textAlign: "center", fontFamily: FONT, fontSize: 110, fontWeight: 900, color: PAPER.ink, opacity: ramp(t, T.take.start + 1.2, 0.8), transform: `translateY(${(1 - ramp(t, T.take.start + 1.2, 1.0)) * 60}px)`, textShadow: `0 8px 0 ${PAPER.brush}, 0 16px 0 ${PAPER.teal}` }}>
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
    { t: T.take.start + 1.2, name: "chime" },
  ];
};
