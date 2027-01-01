// The cover of storks, drawn for itself: father and fourth son eye to eye in the heart (v 0), or as his wings (v 1). Title and pictures inside y 240-1680 (the grid's 3:4 cut).
import React from "react";
import { Img, staticFile } from "remotion";
import { FONT } from "../theme";
import { withFont } from "./parts/paint";
import { Bead, Bucket, CREAM, Flood, Flower, HEADS, Ice, Leaf, Man, PINK, SKY, SNOW, SUN, Stork, heart, poly, spiral, thru, zig, zigRound } from "./parts/icing";

const Cover: React.FC<{ v: number }> = ({ v }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <Img src={staticFile("storks/ground.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Ice d={zigRound([[30, 30], [540, 30], [1050, 30], [1050, 960], [1050, 1890], [540, 1890], [30, 1890], [30, 960]], 34, 11)} w={14} />
      {v === 0 ? <g>
        <Ice d={thru(heart(560, 1060, 27, 90), true)} w={9} c={SKY} flat />
        <Man x={270} y={1690} s={1.5} look={[0.9, -0.2]} tilt={2} r={[122, -262]} hold={<Bucket x={128} y={-150} s={0.94} />} />
        <Stork x={800} y={1690} s={1.6} ring head={{ ...HEADS.rest, h: [-112, -530], b: 176 }} />
        <g transform="translate(500 716) rotate(-6)"><Flood d={poly(heart(0, 0, 5.2, 50))} c="#E0222F" rim={CREAM} w={12} /></g>
      </g> : null}
      <Ice d={zig([60, 1700], [1020, 1700], 44, 12)} w={13} c="#5DB04A" />
      {([[120, 1786, 52, PINK], [300, 1800, 36, SNOW], [470, 1790, 44, SUN], [640, 1800, 36, SKY], [800, 1790, 44, SNOW], [964, 1786, 52, PINK]] as const).map(([x, y, r, c], i) => <Flower key={i} x={x} y={y} r={r} c={c} mid={i % 2 ? SUN : CREAM} rot={i * 17} />)}
      {[210, 385, 555, 720, 882].map((x, i) => <Leaf key={i} x={x - 26} y={1812} l={56} rot={-10 + (i % 2) * 20} />)}
      <Ice d={spiral(128, 150, 54, 2.3, 1)} w={10} c={SKY} flat /><Ice d={spiral(952, 150, 54, 2.3, -1, Math.PI)} w={10} c={SKY} flat /><Bead x={540} y={132} r={18} c={SUN} /><Bead x={470} y={132} r={12} /><Bead x={610} y={132} r={12} />
      <text x={540} y={392} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={108} fill={SNOW} stroke="rgba(60,0,8,0.8)" strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">Չորրորդ որդին</text>
      <g transform="translate(540 508) rotate(-1.5)"><Flood d="M-340 -72H340V72H-340Z" c={SNOW} rim={SNOW} w={22} /><text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill="#B3121F">արագիլ է</text></g>
    </svg>
  </div>
);
export const StorkCover = withFont(Cover);
