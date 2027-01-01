// The cover of the QR code film (1 January 2027): a picture of its own, not a frame of the film. What must be read lies between y 288 and 1640 (the grids cut a cover to its 3:4 middle).
// One still a variant: frame 0 yellow, 1 mint. The pupils look at the bite, so the code cannot be scanned here either (DECISIONS #106).
import React from "react";
import * as THREE from "three";
import { FONT } from "../theme";
import { Inst, rnd } from "./parts/air";
import { withFont } from "./parts/paint";
import { Ball, RBox, Studio, clay, gloss, screenOf, setFull, shotAt } from "./studio";
import { Bar, DARK, Eater, LIGHT, bitten, tileGeo } from "./QrCode3D";

const INK = "#2E2933";
const LOOKS = [{ a: "#FFC531", b: "#FFD769", table: "#B8763F", mark: "#FFFFFF" }, { a: "#7FD6C4", b: "#A3E5D7", table: "#C98B57", mark: "#FFD43B" }];
const Cover: React.FC<{ v: number }> = ({ v }) => {
  setFull(1130, 1.15);
  const L = LOOKS[v % 2], t = 0.35, cam = shotAt(0, [{ at: 0, c: [0.35, 0.69, 0], h: 1.78, yaw: -0.02, pitch: 0.08, fov: 30 }]), S = screenOf([0.62, 0.42, 0.1], cam);
  const rays = Array.from({ length: 20 }, (_, i) => { const q = ((i + 0.3) / 20) * Math.PI * 2, c = (r: number, d: number) => `${(S.x + r * Math.cos(q + d)).toFixed(0)},${(S.y + r * Math.sin(q + d)).toFixed(0)}`; return <polygon key={i} points={`${c(0, 0)} ${c(2300, -0.079)} ${c(2300, 0.079)}`} fill={L.b} />; });
  const bits = (s: number) => Array.from({ length: 26 }, (_, i) => { const k = `cv${s}${i}`, q = rnd(`${k}a`, 0, 1), d = rnd(`${k}d`, 0, 1), z = rnd(`${k}s`, 0.4, 0.95); return new THREE.Matrix4().compose(new THREE.Vector3(0.14 + 0.44 * q, 0.06 + 0.62 * d * (0.45 + 0.55 * q) + 0.12 * q, 0.16 + rnd(`${k}z`, 0, 0.3)), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(`${k}1`, 0, 6), rnd(`${k}2`, 0, 6), rnd(`${k}3`, 0, 6))), new THREE.Vector3(z, z, z)); });
  return (
    <div style={{ position: "absolute", inset: 0, background: L.a, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{rays}</svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 292, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: INK, lineHeight: 1.12 }}>
        <div style={{ fontSize: 128, letterSpacing: -2 }}>Կիսատ կոդ,</div>
        <div style={{ marginTop: 10 }}><span style={{ fontSize: 90, background: L.mark, borderRadius: 26, padding: "0px 32px 10px" }}>բայց աշխատում է</span></div>
      </div>
      <Studio view={cam} at={[0.2, 0.6, 0]} area={1.9} floor={false} light={2.7} keyDir={[2.4, 5, 5]}>
        <RBox at={[0, -0.06, 3.0]} size={[9, 0.12, 7.4]} r={0.04} mat={clay(L.table, { rough: 0.55, coat: 0.25 })} />
        <Bar t={t} gone={bitten} eyes={[{ look: [0.95, -0.95] }, { look: [-0.2, -0.95] }, { look: [0.95, -0.1] }]} />
        <Eater t={t} at={[0.92, 0, 0.24]} yaw={-0.5} open={1.15} s={1.0} roll={0.07} face={{ look: [-0.5, 0.2], brow: 0.7 }} />
        {[[-0.11, -0.16], [0.12, -0.17], [0.16, -0.08]].map(([x, y]) => <Ball key={x} at={[0.92 - 0.3 + x, 0.47 + y, 0.52]} r={[0.02, 0.014, 0.01]} mat={gloss(DARK)} shadow={false} />)}
        <Inst geo={tileGeo()} mat={gloss(DARK)} ms={bits(0)} shadow /><Inst geo={tileGeo()} mat={gloss(LIGHT)} ms={bits(1)} shadow />
      </Studio>
    </div>
  );
};
export const QrCodeCover = withFont(Cover);
