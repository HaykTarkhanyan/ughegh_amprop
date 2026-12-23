// `Peep`: a second small camera on the page, a window (framed card or round) that shows a 3D scene from its own viewpoint: what one eye sees, a face
// next to a diagram. `eyeCam` puts the camera where a person's eye is, so the difference between two eyes is the real one. First used in depth_two_eyes.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Env, Key, useLogo } from "../studio";
import type { View } from "../studio";

const PCam: React.FC<{ v: View; asp: number }> = ({ v, asp }) => {
  const c = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    c.fov = v.fov; c.aspect = asp; c.near = 0.02; c.far = 300;
    c.position.set(...v.pos); c.lookAt(...v.look);
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  });
  return null;
};
export type PeepP = { x: number; y: number; w: number; h: number; view: View; on?: number; line?: string; bg?: string; round?: boolean; at?: V3; area?: number; light?: number; keyDir?: V3; border?: number; opacity?: number; rot?: number; bare?: boolean; blend?: boolean; children: React.ReactNode; over?: React.ReactNode };
// x, y: its middle on the page; `bare`: only the picture, no frame (to lay one on another)
export const Peep: React.FC<PeepP> = ({ x, y, w, h, view, on = 1, line = "#2E2933", bg = "#FFF7EE", round, at = [0, 1, 0], area = 2.4, light = 2.6, keyDir = [3.2, 6.5, 4.6], border = 9, opacity = 1, rot = 0, bare, blend, children, over }) => {
  const ready = useLogo();
  if (on <= 0.01 || !ready) return null;
  const b = bare ? 0 : border;
  return (
    <div style={{ position: "absolute", left: x - w / 2 - b, top: y - h / 2 - b, width: w, height: h, border: `${b}px solid ${line}`, borderRadius: round ? "50%" : bare ? 0 : 30, overflow: "hidden", background: bg, opacity: opacity * clamp01(on * 2),
      transform: `rotate(${rot}deg) scale(${Math.min(on, 1.08)})`, boxShadow: bare ? "none" : "0 12px 30px #5b463640", mixBlendMode: blend ? "multiply" : "normal" }}>
      <ThreeCanvas width={w} height={h} shadows={{ enabled: true, type: THREE.PCFShadowMap }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0 }} camera={{ fov: view.fov, near: 0.02, far: 300 }}>
        <PCam v={view} asp={w / h} />
        <Env k={0.5} />
        <color attach="background" args={[bg]} />
        <hemisphereLight args={["#ffffff", "#f0dcc4", 1.15]} />
        <Key at={at} area={area} k={light} dir={keyDir} />
        <directionalLight position={[-5, 3.5, -4]} intensity={0.9} color="#dff1ff" />
        {children}
      </ThreeCanvas>
      {over}
    </div>
  );
};
// a camera at the middle of an eyeball looking straight ahead (dir), so near things jump against far ones as in a real head
export const eyeCam = (eye: V3, dir: V3, fov: number): View => ({ pos: eye, look: [eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2]], fov });
