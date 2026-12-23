// A lamp with its beam (`Cone`): normal blending on a light page, additive (`dark`) on a dark stage, so the beam does not paint people grey.
// First used in stain_spotlight.
import React from "react";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, clay } from "../studio";

export const Cone: React.FC<{ at: V3; r?: number; h?: number; k: number; dark?: boolean }> = ({ at, r = 0.62, h = 3.6, k, dark }) => k <= 0.02 ? null : (
  <group position={at}>
    <mesh position={[0, h / 2, 0]} material={light(dark ? 0.17 : 0.2, k, dark)}><cylinderGeometry args={[0.07, r, h, 48, 1, true]} /></mesh>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={light(dark ? 0.5 : 0.5, k, dark)}><circleGeometry args={[r, 56]} /></mesh>
    <group position={[0, h, 0]}>
      <mesh position={[0, 0.09, 0]} material={clay("#3B3642", { rough: 0.4 })}><cylinderGeometry args={[0.07, 0.12, 0.24, 28]} /></mesh>
      <Ball at={[0, -0.02, 0]} r={[0.1, 0.03, 0.1]} mat={clay("#FFF2C4", { emissive: "#FFE9A0", glow: 1.2 * Math.max(0.1, Math.round(k * 10) / 10) })} shadow={false} />
    </group>
  </group>
);
export const lights = new Map<string, THREE.MeshBasicMaterial>();
export const light = (o: number, k: number, add?: boolean) => {
  const a = Math.round(o * clamp01(k) * 60) / 60;
  const key = `${a}${add ? "+" : ""}`;
  if (!lights.has(key)) lights.set(key, new THREE.MeshBasicMaterial({ color: "#FFE08A", transparent: true, opacity: a, side: THREE.FrontSide, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  return lights.get(key) as THREE.MeshBasicMaterial;
};
