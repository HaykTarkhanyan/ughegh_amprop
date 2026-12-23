// A bathroom with a tub full of foam and a duck, and the pose of someone sitting in it (`soak`). First used in wrinkled_fingers.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../kit3";
import { Ball, Lathe, RBox, Seg, Swarm, TOY, clay, gloss, metal } from "../studio";
import type { ToyPose } from "../studio";
import { once } from "./bighand";
import { Copies } from "./folk";

export const TUB: [number, number][] = [[0, 0.06], [0.42, 0.065], [0.6, 0.13], [0.72, 0.34], [0.78, 0.54], [0.84, 0.585], [0.87, 0.62], [0.83, 0.655], [0.77, 0.63], [0.72, 0.5], [0.62, 0.26], [0.4, 0.18], [0, 0.17]];
export const WATER_Y = 0.53;
export const Bathroom: React.FC<{ t: number; wall?: string; foam?: number }> = ({ t, wall = "#CFE7EA", foam = 1 }) => (
  <group>
    <RBox at={[0, 1.9, -1.75]} size={[9, 4.4, 0.1]} r={0.02} mat={clay("#F7FBFA", { rough: 0.8 })} shadow={false} />
    <Copies geo={once("tile", () => new THREE.BoxGeometry(0.405, 0.405, 0.05))} mat={clay("#FFFFFF", { rough: 0.25, coat: 0.5 })} shadow={false}
      items={Array.from({ length: 20 * 9 }, (_, i) => ({ p: [((i % 20) - 9.5) * 0.43, 0.22 + Math.floor(i / 20) * 0.43, -1.69] as V3, c: (i + Math.floor(i / 20)) % 7 === 0 ? "#A9D6DA" : wall }))} />
    <RBox at={[0, -0.05, 0]} size={[9, 0.1, 5]} r={0.02} mat={clay("#F3E3D2", { rough: 0.5, coat: 0.2 })} />
    <RBox at={[0, 0.012, 1.45]} size={[1.3, 0.03, 0.62]} r={0.015} mat={clay("#F2A5BB", { rough: 1 })} />
    {/* the tub, its long side towards us */}
    <Lathe at={[0, 0, 0]} name="tub" pts={TUB} scale={[0.76, 1, 1.22]} mat={gloss("#FFFFFF", { rough: 0.18 })} />
    {[[-0.34, 0.62], [0.34, 0.62], [-0.34, -0.62], [0.34, -0.62]].map(([x, z]) => <Ball key={`${x}${z}`} at={[x, 0.045, z]} r={[0.06, 0.055, 0.06]} mat={metal("#D9A93C")} />)}
    <mesh position={[0, WATER_Y, 0]} scale={[0.76, 1, 1.22]} material={gloss("#6CC4EE", { rough: 0.08 })} receiveShadow><cylinderGeometry args={[0.735, 0.7, 0.04, 64]} /></mesh>
    {[0, 1, 2].map((i) => { const k = (t * 0.35 + i / 3) % 1; return <mesh key={i} position={[-0.18, WATER_Y + 0.022, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={0.1 + 0.42 * k} material={clay("#FFFFFF", { opacity: Math.round(0.5 * (1 - k) * 20) / 20 })}><torusGeometry args={[1, 0.018, 8, 48]} /></mesh>; })}
    {/* foam along the rim and round the bather */}
    {foam > 0 ? <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 0.5 })} pts={Array.from({ length: 110 }, (_, i) => {
      const a = random(`fa${i}`) * Math.PI * 2, back = i % 3 === 0;
      const x = back ? (random(`fx${i}`) - 0.5) * 0.86 : Math.sin(a) * 0.47, z = back ? -0.2 + 0.22 * random(`fz${i}`) : Math.cos(a) * 0.76;
      return { p: [x + 0.03 * random(`fb${i}`), WATER_Y + 0.02 + 0.035 * random(`fc${i}`) + 0.006 * Math.sin(t * 2 + i), z] as V3, r: 0.03 + 0.045 * random(`fr${i}`) };
    })} /> : null}
    {/* a rubber duck */}
    <group position={[0.3, WATER_Y + 0.04 + 0.01 * Math.sin(t * 2.2), 0.42]} rotation={[0.05 * Math.sin(t * 1.7), -0.6 + 0.2 * Math.sin(t * 0.8), 0]} scale={1.15}>
      <Ball at={[0, 0.03, 0]} r={[0.075, 0.055, 0.1]} mat={gloss("#FFD43B")} />
      <Ball at={[0, 0.115, 0.055]} r={0.055} mat={gloss("#FFD43B")} />
      <Ball at={[0, 0.105, 0.115]} r={[0.03, 0.012, 0.026]} mat={gloss("#F2802B")} />
      {[-1, 1].map((s) => <Ball key={s} at={[s * 0.028, 0.13, 0.1]} r={0.009} mat={gloss("#2B2530")} shadow={false} />)}
    </group>
    {/* a towel on a rail */}
    <Seg a={[1.05, 1.62, -1.6]} b={[1.95, 1.62, -1.6]} r={0.02} mat={metal("#D9A93C")} />
    <RBox at={[1.5, 1.25, -1.58]} size={[0.56, 0.78, 0.06]} r={0.028} mat={clay("#F2A5BB", { rough: 1 })} />
    <RBox at={[1.5, 1.02, -1.545]} size={[0.56, 0.06, 0.03]} r={0.01} mat={clay("#FFFFFF", { rough: 1 })} />
  </group>
);
export const soak = (o: ToyPose, hip = 0.31, s = 1): ToyPose => ({ hip: hip / s - TOY.hip, feet: [{ p: [-0.1, 0.19, 0.74] }, { p: [0.1, 0.19, 0.74] }], ...o });
