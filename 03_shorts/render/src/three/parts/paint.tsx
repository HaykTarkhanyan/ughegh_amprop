// Text painted on 3D things: `canvasMat` (any drawing as a cached material), `Words` (one line on a transparent plane), `Page` (a tear-off calendar page) and
// `withFont`, which every scene that paints text must be wrapped in: the canvas needs the Armenian font before the first frame. First used in leap_years.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { fontLoaded } from "../../theme";
import type { V3 } from "../kit3";
import { tr } from "../../lang";
import { RBox, clay, metal } from "../studio";

const mats = new Map<string, THREE.MeshStandardMaterial>();
export const canvasMat = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.MeshStandardMaterial => {
  const hit = mats.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.75, envMapIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2 });
  mats.set(key, m);
  return m;
};
export const INK3 = "#2E2933";
// one line of text, `h` metres high; it shrinks to fit `max` metres of width
export const Words: React.FC<{ children: string; at?: V3; rot?: V3; h: number; max?: number; color?: string }> = ({ children, at = [0, 0, 0], rot, h, max = 9, color = INK3 }) => {
  const s = tr(children);
  const H = 160, W = Math.max(160, Math.round(s.length * 118)), m = canvasMat(`w|${s}|${color}`, W, H, (g) => { g.font = "850 112px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(s, W / 2, H / 2 + 5, W); });
  const w = (h * W) / H, k = Math.min(1, max / w);
  return <mesh position={at} rotation={rot} scale={[w * k, h * k, 1]} material={m} receiveShadow><planeGeometry args={[1, 1]} /></mesh>;
};
// a calendar page 1 wide, 1.12 high, its middle at the origin: month on the band, a big number, a line under it
export const Page: React.FC<{ n: string; month?: string; foot?: string; band?: string; at?: V3; rot?: V3; s?: number; rings?: boolean; ink?: string; paper?: string; cross?: boolean }> = ({ n, month = "", foot = "", band = "#D7263D", at = [0, 0, 0], rot, s = 1, rings, ink = INK3, paper = "#FFFFFF", cross }) => s <= 0.01 ? null : (
  <group position={at} rotation={rot} scale={s}>
    <RBox at={[0, 0, -0.03]} size={[1, 1.12, 0.05]} r={0.02} mat={clay(paper, { rough: 0.85 })} />
    <RBox at={[0, 0.42, -0.026]} size={[1.0, 0.28, 0.06]} r={0.02} mat={clay(band, { rough: 0.6 })} />
    <mesh position={[0, 0, 0.0062]} material={canvasMat(`p|${n}|${month}|${foot}|${ink}|${cross ? 1 : 0}`, 512, 574, (g) => {
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#FFFFFF"; g.font = "850 74px NotoArm"; g.fillText(month, 256, 74, 480);
      g.fillStyle = ink; g.font = `900 ${n.length > 3 ? 170 : 270}px NotoArm`; g.fillText(n, 256, foot ? 312 : 350, 470);
      if (foot) { g.font = "750 62px NotoArm"; g.fillStyle = "#6E6676"; g.fillText(foot, 256, 508, 480); }
      if (cross) { g.strokeStyle = "#D7263D"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(90, 190); g.lineTo(422, 500); g.moveTo(422, 190); g.lineTo(90, 500); g.stroke(); }
    })} receiveShadow><planeGeometry args={[1, 1.12]} /></mesh>
    {rings ? [-0.26, 0.26].map((x) => <mesh key={x} position={[x, 0.56, 0]} rotation={[0, Math.PI / 2, 0]} material={metal()} castShadow><torusGeometry args={[0.065, 0.014, 10, 28]} /></mesh>) : null}
  </group>
);
export const withFont = <P extends object>(Scene: React.FC<P>): React.FC<P> => {
  const Ready: React.FC<P> = (p) => {
    const [ok, setOk] = useState(false);
    const [h] = useState(() => delayRender("font for painted text"));
    useEffect(() => { fontLoaded.then(() => setOk(true)); }, []);
    useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
    return ok ? <Scene {...p} /> : null;
  };
  return Ready;
};
