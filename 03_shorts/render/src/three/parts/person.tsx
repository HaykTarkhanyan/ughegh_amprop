// `Person`: the kit's figure with real hands instead of balls. `hands` says for each arm which way the fingers point (dir), where the back of the hand looks
// (up) and the pose, in the person's own frame; without an entry the arm keeps its ball. `at` in children is the person's own frame too. First used in hangover.
import React from "react";
import type { V3 } from "../kit3";
import { INKY, Toy } from "../studio";
import type { ToyLook, ToyPose } from "../studio";
import { Cuff, Hand, aimHand, wrists } from "./toyhand";
import type { HandPose } from "./toyhand";

export type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
export type PersonP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
export const Person: React.FC<PersonP> = ({ at = [0, 0, 0], yaw = 0, look, pose, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <Toy at={at} yaw={yaw} look={look} pose={pose} {...p}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}
      {children}
    </Toy>
  );
};
// the middle of a hand (for what it holds), in the person's own frame
export const palm = (pose: ToyPose, i: 0 | 1, dir: V3, k = 0.09): V3 => { const c = wrists(pose, [0, 0, 0], 0)[i].c, n = Math.hypot(...dir); return [c[0] + (dir[0] / n) * k, c[1] + (dir[1] / n) * k, c[2] + (dir[2] / n) * k]; };
// sitting at a table: the hips are at `at`, the feet in front
export const sit = (o: ToyPose = {}): ToyPose => ({ hip: -0.335, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.14, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.14, 0.62, 0.3], pole: [1, -0.4, -0.3] }], ...o });
