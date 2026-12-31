// Cover ideas for in_rainbows in the look of the film (31 December 2026): the title stacked as on the album, ten lines of light. A still each: v 1 and 2.
// What must be read lies between y 288 and 1640 (the grids cut a cover to its 3:4 middle).
import React from "react";
import { BLACK, C, Lines, Man, RB, Tx, W, along, beside } from "./InRainbows";
import type { Key, P2 } from "./InRainbows";

const Page: React.FC<{ keys: Key[]; children: React.ReactNode }> = ({ keys, children }) => (
  <div style={{ position: "absolute", inset: 0, background: BLACK }}><Lines keys={keys} t={1} /><svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg></div>
);
const Title: React.FC<{ y: number }> = ({ y }) => <><Tx x={540} y={y} size={150} c={C[3]}>ՎՃԱՐԻՐ՝</Tx><Tx x={540} y={y + 138} size={118} c={C[1]}>ԻՆՉՔԱՆ ՈՒԶԵՍ</Tx></>;

const big: P2[] = [[322, 1010], [318, 880], [398, 760], [545, 714], [700, 764], [780, 890], [736, 1030], [622, 1130], [556, 1220], [548, 1330]];
const Question: React.FC = () => <Page keys={[{ at: -9, dur: 0.1, f: beside(along(big), 16), s: () => ({ w: 2.1 }) }]}><Title y={428} /><Man x={548} y={1610} k={1.5} mouth={1} look={[0, -0.5]} /></Page>;

// the open gate, and somebody climbing over the fence next to it
const Fence: React.FC = () => {
  const y = 1240, k = 1, gate = 270, boards = Array.from({ length: 27 }, (_, j) => 4 + j * 42).filter((x) => x < gate - 118 || x > gate + 118);
  return (
    <Page keys={[{ at: -9, dur: 0.1, f: (i, u) => { const r = 240 + (9 - i) * 37, a = Math.PI * (1 + u); return [RB.x + r * Math.cos(a), 1330 + r * 0.98 * Math.sin(a)]; }, s: () => ({ w: 3.6 * k }) }]}>
      <Title y={420} />
      <Man x={900} y={y - 4} k={1.15} mouth={1} rot={10} arms={[1, 1]} look={[-0.4, 0]} />
      {[y + 80, y + 270].map((h) => <g key={h}><rect x={0} y={h} width={gate - 118} height={26} fill={W} /><rect x={gate + 118} y={h} width={1080} height={26} fill={W} /></g>)}
      {boards.map((x) => <path key={x} d={`M${x - 15} 1920 V${y + 24} L${x} ${y} L${x + 15} ${y + 24} V1920 Z`} fill={W} stroke={BLACK} strokeWidth={4} />)}
      {[-118, 94].map((d) => <rect key={d} x={gate + d} y={y - 70} width={26} height={800} fill={W} />)}
      <rect x={gate - 170} y={y - 170} width={340} height={124} rx={22} fill={BLACK} stroke={W} strokeWidth={10} /><Tx x={gate} y={y - 78} size={84}>ՁՐԻ</Tx>
      <Man x={620} y={y + 180} k={1.35} mouth={1} rot={-8} arms={[1, 1]} look={[0.3, -0.8]} />
      <rect width={1080} height={300} y={1620} fill="url(#fade)" /><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopOpacity={0} /><stop offset="1" stopOpacity={0.85} /></linearGradient></defs>
    </Page>
  );
};
export const RainbowCover: React.FC<{ v: number }> = ({ v }) => (v === 1 ? <Question /> : <Fence />);
