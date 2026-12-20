// Small helpers for the three.js Shorts (DECISIONS #71): a camera that follows keyframes on the Remotion clock, a thin
// rod between two points, and timing helpers. Everything is a pure function of the frame (no useFrame, no clocks), so a
// render is frame-exact and any frame can be rendered alone.
import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { easeInOut, lerp } from "../theme";

export type V3 = [number, number, number];
export const PAPER = { bg: "#FFF7EE", ink: "#2E2933", dim: "#7D7482", pink: "#EC5A92", teal: "#1E9C8C", brush: "#B3E3D4", skin: "#F7CBA6", hi: "#FFD43B" };

// Layout of the three.js Shorts (Hayk's review of PR 1, 2026-12-20): title at y 190, the source card under it (y 300),
// the picture in CANVAS_TOP-CANVAS_BOTTOM, the captions lower than the channel's 1210 so the picture gets the room
// (Hayk: "the subtitles a bit lower"); two caption lines end near y 1484, above the platforms' bottom title strip. Keep
// key items left of RAIL_X: the like / comment rail covers x 960-1080 below y ~900 (manim/AUTHORING.md).
export const CANVAS_TOP = 420;
export const CANVAS_BOTTOM = 1280;
export const CAPTION_TOP = 1300;
export const RAIL_X = 940;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// 1 inside [t0, t1), with soft edges of `edge` seconds
export const window01 = (t: number, t0: number, t1: number, edge = 0.25) => clamp01((t - t0) / edge) * clamp01((t1 - t) / edge);

// Camera keyframes: each key starts moving at `at` and arrives `dur` seconds later; the pose before the first key is
// the first key's pose. Keys must be in time order.
export type CamKey = { at: number; dur?: number; pos: V3; look: V3; fov?: number };
export const camAt = (t: number, keys: CamKey[]) => {
  let pos = keys[0].pos;
  let look = keys[0].look;
  let fov = keys[0].fov ?? 40;
  for (const k of keys.slice(1)) {
    if (t < k.at) break;
    const e = easeInOut(clamp01((t - k.at) / (k.dur ?? 1)));
    pos = mix3(pos, k.pos, e);
    look = mix3(look, k.look, e);
    fov = lerp(fov, k.fov ?? fov, e);
  }
  return { pos, look, fov };
};

// Sets the canvas camera on every render; ThreeCanvas advances R3F in a passive effect after this layout effect.
export const CameraRig: React.FC<{ pos: V3; look: V3; fov: number }> = ({ pos, look, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...look);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};

const UP = new THREE.Vector3(0, 1, 0);
// A cylinder from a to b (a sight line, a ruler).
export const Rod: React.FC<{ a: V3; b: V3; r?: number; color: string; opacity?: number }> = ({ a, b, r = 0.02, color, opacity = 1 }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 1e-6 || opacity <= 0.001) return null;
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 12]} />
      <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
};

// Soft paper-friendly lighting used by both scenes.
export const PaperLights: React.FC = () => (
  <>
    <hemisphereLight args={["#ffffff", "#e8dccd", 2.2]} />
    <directionalLight position={[4, 7, 5]} intensity={1.6} />
  </>
);

// Where a world point lands on the page, in px from the canvas's top-left (for HTML labels that follow 3D parts).
// Builds the same perspective camera the canvas uses, so labels stay on their parts while the camera moves.
export const toScreen = (p: V3, cam: { pos: V3; look: V3; fov: number }, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 400);
  c.position.set(...cam.pos);
  c.lookAt(...cam.look);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h };
};
