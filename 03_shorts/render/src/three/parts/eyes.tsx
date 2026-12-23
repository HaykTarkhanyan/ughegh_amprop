// Big eyes that turn, for Shorts about looking: `EyePerson` is the kit's person with real eyeballs, `aimEyes` makes them look at a 3D point, `Beam` the line of
// sight, `Ring` a ring round what is looked at. First used in train_eyes.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Arrow3, Ball, Toy, clay, fade, gloss, joints, screenOf } from "../studio";
import type { Face, ToyLook, ToyPose, View } from "../studio";


export const GAZE = "#FF9A1F";
export const BLUE = "#2F8FD6";

// ================================================================ small tools
export const store = new Map<string, unknown>();
export const once = <A,>(k: string, make: () => A): A => { if (!store.has(k)) store.set(k, make()); return store.get(k) as A; };
export const v3 = (p: THREE.Vector3): V3 => [p.x, p.y, p.z];

// a thin straight rod in one unit geometry (a sight line)
export const Beam: React.FC<{ a: V3; b: V3; r?: number; k?: number; color?: string }> = ({ a, b, r = 0.008, k = 1, color = GAZE }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A);
  const L = D.length() * clamp01(k);
  if (L < 0.005) return null;
  D.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D);
  return <mesh position={A.addScaledVector(D, L / 2)} quaternion={q} scale={[r, L, r]} geometry={once("beam", () => new THREE.CylinderGeometry(1, 1, 1, 16))} material={clay(color, { emissive: color, glow: 0.55, rough: 0.4 })} />;
};

// ================================================================ real eyes on the kit's heads (head radius 0.2; goes into Toy onHead)
export const EYE = { x: 0.08, y: 0.03, z: 0.142, r: 0.062 };
export const cap = (r: number, th: number) => once(`cap|${r}|${th}`, () => new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, 0, th).rotateX(Math.PI / 2)); // its pole on +z
export type EyesP = { yaw?: number; pitch?: number; open?: number; iris?: string; skin?: string; ghosts?: number[]; arrow?: number; lash?: boolean; cross?: number; each?: [number, number]; irises?: [string, string] };
// cross: how far (radians) each eye turns to the nose, for something near; each: openness of the eye at x < 0 and at x > 0 (a wink); irises: a colour for each
export const Eyes: React.FC<EyesP> = ({ yaw = 0, pitch = 0, open = 1, iris = BLUE, skin = "#F7CBA6", ghosts = [], arrow = 0, lash = true, cross = 0, each = [1, 1], irises }) => {
  const { r } = EYE;
  const white = gloss("#FFFFFF", { rough: 0.18, coat: 1, env: 0.7 });
  const lid = clay(skin, { rough: 0.55 });
  return (
    <group>
      {[-1, 1].map((s) => { const i = s < 0 ? 0 : 1, up = -lerp(-0.72, 0.76, clamp01(open * each[i])), col = irises?.[i] ?? iris; return (
        <group key={s} position={[s * EYE.x, EYE.y, EYE.z]}>
          <Ball at={[0, 0, 0]} r={r} mat={white} />
          {ghosts.map((g, i) => (
            <group key={i} rotation={[-pitch, g, 0, "YXZ"]}>
              <mesh geometry={cap(r * 1.006, 0.5)} material={fade(iris, 0.3)} />
              <mesh geometry={cap(r * 1.012, 0.25)} material={fade("#17141C", 0.3)} />
            </group>
          ))}
          <group rotation={[-pitch, yaw - s * cross, 0, "YXZ"]}>
            <mesh geometry={cap(r * 1.012, 0.52)} material={gloss("#1B2A44", { rough: 0.15, coat: 1 })} />
            <mesh geometry={cap(r * 1.02, 0.465)} material={gloss(col, { rough: 0.15, coat: 1, emissive: col, glow: 0.12 })} />
            <mesh geometry={cap(r * 1.028, 0.255)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} />
            {/* the highlight stands out further than the lids, so it goes as they close */}
            {open * each[i] > 0.3 ? <Ball at={[0.017, 0.021, r * 0.985]} r={0.0088 * clamp01((open * each[i] - 0.3) / 0.15)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} /> : null}
          </group>
          {/* lids: half shells of skin; the upper one comes down to close */}
          <group rotation={[up, 0, 0]}>
            <mesh geometry={once("lidU", () => new THREE.SphereGeometry(EYE.r * 1.09, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={lid} castShadow />
            {lash ? <mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("lash", () => new THREE.TorusGeometry(EYE.r * 1.088, 0.0034, 10, 60, 2.3).rotateZ((Math.PI - 2.3) / 2))} material={gloss("#2B2530")} /> : null}
          </group>
          <group rotation={[0.86, 0, 0]}><mesh geometry={once("lidL", () => new THREE.SphereGeometry(EYE.r * 1.08, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={lid} /></group>
        </group>
      ); })}
      {arrow > 0.02 ? <Arrow3 a={[-0.125, 0.17, 0.25]} d={[0.25, 0, 0]} color={GAZE} k={arrow} r={0.0115} /> : null}
    </group>
  );
};
// the small ink eyes of the kit are shut and hidden under the hair (elevation 1.25), its brows go above the eyeballs
export const faceFor = (f: Face = {}): Face => {
  const brow = 1.8 + (f.brow ?? 0) * 0.8;
  return { ...f, eyes: 0, brow, look: [0, 1.15 / 0.12] };
};
export const EyePerson: React.FC<{ at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; children?: React.ReactNode; onTorso?: React.ReactNode; onHead?: React.ReactNode }> = ({ eyes = {}, pose, onHead, look, ...p }) => (
  <Toy {...p} look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin} {...eyes} />{onHead}</>} />
);
// where a person's head is in the world, and what the eyes must do to look at a point
export const headOf = (at: V3, yaw: number, pose: ToyPose, scale = 1) => {
  const J = joints(pose);
  const h = pose.head ?? {};
  return new THREE.Matrix4().makeTranslation(...at).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
    .multiply(new THREE.Matrix4().makeTranslation(J.head.x, J.head.y, J.head.z)).multiply(J.M).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0, "YXZ")));
};
export const eyeAt = (m: THREE.Matrix4, s = 0, out = 0.07): V3 => v3(new THREE.Vector3(s * EYE.x, EYE.y, EYE.z + out).applyMatrix4(m));
export const aimEyes = (m: THREE.Matrix4, p: V3) => {
  const q = new THREE.Vector3(...p).applyMatrix4(m.clone().invert()).sub(new THREE.Vector3(0, EYE.y, EYE.z));
  return { yaw: Math.max(-0.62, Math.min(0.62, Math.atan2(q.x, q.z))), pitch: Math.max(-0.45, Math.min(0.4, Math.atan2(q.y, Math.hypot(q.x, q.z)))) };
};

export const Ring: React.FC<{ p: V3; view: View; r: number; on?: number }> = ({ p, view, r, on = 1 }) => {
  const q = screenOf(p, view);
  return on <= 0.01 ? null : <div style={{ position: "absolute", left: q.x - r, top: q.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `10px solid ${GAZE}`, boxSizing: "border-box", opacity: clamp01(on), boxShadow: "0 0 0 4px #FFFFFFB0" }} />;
};
