// The back half of a turned body with its cut faces: pots, bottles and flasks cut open. `pts` is the closed outline of the wall, x = radius. First used in rice_cooker.
import React from "react";
import * as THREE from "three";
import { clay, fade } from "../studio";
import { keep } from "./air";

export type P2 = [number, number];
export const Half: React.FC<{ name: string; pts: P2[]; c: string; cut?: string; o?: number; y?: number }> = ({ name, pts, c, cut, o, y = 0 }) => {
  const g = keep(`rchalf|${name}`, () => new THREE.LatheGeometry([...pts, pts[0]].map(([x, h]) => new THREE.Vector2(x, h)), 40, Math.PI / 2, Math.PI)), f = keep(`rcface|${name}`, () => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, h]) => new THREE.Vector2(x, h)))));
  const m = o === undefined ? clay(c, { rough: 0.45, side: THREE.DoubleSide }) : fade(c, o, { rough: 0.1, side: THREE.DoubleSide }), k = o === undefined ? clay(cut ?? c, { rough: 0.8, side: THREE.DoubleSide }) : m;
  return <group position={[0, y, 0]}><mesh geometry={g} material={m} castShadow={o === undefined} receiveShadow /><mesh geometry={f} material={k} position={[0, 0, 0.001]} /><mesh geometry={f} material={k} position={[0, 0, 0.001]} scale={[-1, 1, 1]} /></group>;
};
