// The cover of the Batman film (1 January 2027): a picture of its own, in the Yerevan carriage. What must be read lies between y 288 and 1640 (the grids cut a cover to its 3:4 middle).
// One still a variant: frame 0 Batman holding the pole between two passengers who stare at him, frame 1 with the pregnant woman beside him.
import React from "react";
import { FONT } from "../theme";
import { withFont } from "./parts/paint";
import { Studio, setFull, shotAt } from "./studio";
import { BatmanFor, Carriage, FAR, HP, LEFT, Mum, RIGHT, Rider, across } from "./BatmanMetro3D";

const INK = "#2E2933";
const Cover: React.FC<{ v: number }> = ({ v }) => {
  setFull(1130, 1.15);
  const t = 0.4, two = v % 2 === 1, cam = shotAt(0, [{ at: 0, c: [-0.75, two ? 1.27 : 1.24, FAR], h: two ? 1.66 : 1.54, yaw: HP, pitch: -0.02, fov: 50 }]), see: [number, number, number] = [-0.55, 1.6, FAR + (two ? 0.2 : 0)];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F3F2EA", overflow: "hidden" }}>
      <Studio view={cam} at={[-1, 0.9, FAR]} area={2.6} floor={false} light={2.5} keyDir={[4, 5, 2.4]}>
        <Carriage t={t} run={0} open={[0, two ? 0.55 : 0.5]} out="yerevan" town="yerevan" {...across} />
        <Rider side={-1} z={FAR + 0.98} look={LEFT[5]} t={t} i={5} kind="book" wake={1} see={see} run={0} face={{ smile: -0.1, open: 0.55, brow: 1, blush: 0.5 }} />
        <Rider side={-1} z={FAR - 0.98} look={RIGHT[2]} t={t} i={8} kind="phone" wake={1} see={see} run={0} face={{ smile: 0.1, open: 0.4, brow: 1, blush: 0.5 }} />
        <BatmanFor at={[-0.55, 0, FAR + (two ? 0.3 : 0)]} yaw={HP} t={2.1} wind={1.5} see={[3, 1.35, FAR]} pose={{ arms: two ? [{ to: [-0.24, 0.93, 0.1], pole: [-1, 0, -0.4] }, { to: [0.24, 0.93, 0.1], pole: [1, 0, -0.4] }] : [{ to: [-0.25, 0.94, 0.1], pole: [-1, 0, -0.4] }, { to: [0.25, 0.94, 0.1], pole: [1, 0, -0.4] }], face: { smile: 0.25, brow: -0.35, blush: 0.35 } }} />
        {two ? <Mum at={[-0.5, 0, FAR - 0.34]} yaw={HP - 0.1} t={1.2} see={[-0.1, 1.52, FAR + 0.42]} face={{ smile: 0.25, brow: 0.9, blush: 0.6 }} /> : null}
      </Studio>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640, background: "linear-gradient(180deg, #F3F2EA 84%, #F3F2EA00)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 256, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: INK, lineHeight: 1.12 }}>
        <div style={{ fontSize: 144, letterSpacing: -2 }}>Բեթմենը</div>
        <div style={{ marginTop: 48 }}><span style={{ fontSize: 126, background: "#FFD43B", borderRadius: 28, padding: "0px 34px 12px" }}>մետրոյում</span></div>
      </div>
    </div>
  );
};
export const BatmanMetroCover = withFont(Cover);
