// The cover of stone_symphony (1 January 2027): the real column ends at night, some of them lit, the seven-sided one in the middle with its outline. What must be read lies between y 288 and 1640.
// One still a variant: frame 0 warm stones and white cracks, frame 1 lava in the cracks.
import React from "react";
import { FONT } from "../theme";
import { withFont } from "./parts/paint";
import { Light, Rock, onPage, usePictures } from "./parts/rocklight";
import type { P2 } from "./parts/rocklight";
import { Draw, ENDS, SEVEN, SVG, near } from "./StoneSymphony3D";

const ON: [P2, number][] = [[[1287, 1327], 0.75], [[1250, 973], 0.5], [[700, 1228], 0.55], [[976, 838], 0.9], [[1509, 1228], 0.95], [[820, 874], 0.35], [[1504, 844], 0.4], [[1230, 1662], 0.5]];
const Cover: React.FC<{ v: number }> = ({ v }) => {
  const ok = usePictures(["ends.jpg", "ends_z.jpg", "ends_line.png"].map((f) => `stone_symphony/${f}`), ["stone_symphony/ends_id.png"]), hot = v % 2 === 1;
  const view = { c: [SEVEN.c[0] + 90, SEVEN.c[1] - 230] as P2, z: 1.02 };
  if (!ok) return null;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#050609" }}>
      <Light><Rock photo={ENDS} view={view} t={3} floor={0} amb={hot ? 0.12 : 0.2} spot={{ at: [1100, 1250], r: 820, k: hot ? 0.5 : 0.85 }} lit={hot ? [[SEVEN.id, "#FFD43B", 0.75]] : [...ON.map(([p, k]) => [near(...p).id, "#FFD43B", k * 0.75] as const), [SEVEN.id, "#FFF2CF", 0.5]]} line={hot ? 1.25 : 0.5} warm={hot ? 1 : 0} /></Light>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,5,8,0.9) 0, rgba(4,5,8,0.72) 480px, rgba(4,5,8,0) 820px)" }} />
      <SVG><Draw p={SEVEN.pts.map((q) => onPage(view, q))} k={1} color="#FFD43B" w={15} /></SVG>
      <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.14 }}>
        <div style={{ fontSize: 132, letterSpacing: -2, color: "#FFFFFF" }}>Ո՞վ է տաշել</div>
        <div style={{ marginTop: 34 }}><span style={{ fontSize: 88, letterSpacing: -1, color: "#17161C", background: "#FFD43B", borderRadius: 28, padding: "0px 34px 12px" }}>Քարերի սիմֆոնիան</span></div>
      </div>
    </div>
  );
};
export const StoneCover = withFont(Cover);
