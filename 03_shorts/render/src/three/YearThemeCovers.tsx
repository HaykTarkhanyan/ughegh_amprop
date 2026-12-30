// Cover ideas for «Տարվան անուն տուր» in the cloth look of the film (31 December 2026). A still each: v 1 to 5. What must be read lies between y 288 and 1640 (the grids cut a cover to its 3:4 middle).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Button, Defs, Felt, Label, Man, Needle, Patch, Sheet, Snow, Stitch, Txt, Yarn, Book, box, circle, smoothD } from "./YearTheme";

type P2 = [number, number];
const RED = "#C8322F", OCHRE = "#E9A93A", TEAL = "#4F7C82", SAGE = "#7FA08B", CLAY = "#C9764F", NAVY = "#2F4A5C", LINEN = "#F7F1E6", INK = "#3A2413", PLUM = "#8A5A78", SKY = "#8FB6C9", YELLOW = "#FFD43B";
const At: React.FC<{ x: number; y: number; r?: number; s?: number; children: React.ReactNode }> = ({ x, y, r = 0, s = 1, children }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>{children}</g>;
const Cloth: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <AbsoluteFill><svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920"><Defs boil={1} /><rect width={1080} height={1920} fill={c} /><rect width={1080} height={1920} fill="url(#weave)" />{children}<rect width={1080} height={1920} fill="url(#vig)" /></svg></AbsoluteFill>
);
// two lines, the second on a strip of yellow felt: the same place and rhythm as on the other covers of the channel
const Title: React.FC<{ a: string; b: string; y?: number; sa?: number; sb?: number; w: number; ink?: string }> = ({ a, b, y = 356, sa = 160, sb = 134, w, ink = INK }) => (
  <><At x={540} y={y + 212} r={-1.2}><Felt d={box(w, sb * 1.5, 24)} c={YELLOW} /><Stitch d={box(w - 30, sb * 1.5 - 30, 16)} c="#B07A12" w={5} /><Txt y={-4} size={sb}>{b}</Txt></At><Txt x={540} y={y} size={sa} c={ink}>{a}</Txt></>
);
const TWO: P2[] = [[8, 100], [36, 28], [104, 0], [172, 30], [190, 108], [150, 196], [72, 282], [6, 356], [66, 352], [138, 356], [204, 350]], SEVEN: P2[] = [[0, 16], [66, 4], [136, 10], [204, 2], [168, 112], [126, 226], [100, 356]];
const ZERO: P2[] = circle(1, 14).map(([x, y]) => [100 + 94 * x, 178 + 178 * y]);

const Yarn2027: React.FC = () => {
  const X = (i: number) => 74 + i * 244, Y = 794, S = 1.12, put = (pts: P2[], i: number): P2[] => pts.map(([x, y]) => [X(i) + x, Y + y * S]), tail: P2[] = [[X(3) + 100, Y + 356 * S], [X(3) + 92, 1262], [904, 1340], [872, 1404], [792, 1412]];
  return (
    <Cloth c="#F2E4BF">
      <Title a="Տարվան" b="անուն տուր" w={960} />
      <Patch pts={[[-80, 1570], [240, 1520], [560, 1556], [860, 1516], [1180, 1560], [1180, 2050], [-80, 2050]]} c={TEAL} m={[0.985, 0.95]} />
      <Yarn d={smoothD(put(TWO, 0))} w={54} /><Yarn d={smoothD(put(ZERO, 1), true)} w={54} /><Yarn d={smoothD(put(TWO, 2))} w={54} /><Yarn d={smoothD([...put(SEVEN, 3), ...tail.slice(1)])} w={54} />
      <At x={664} y={1412} r={180} s={1.5}><Needle /></At><Man x={560} y={1600} s={1.14} pose={{ l: [-78, -110], r: [98, -166], smile: 1, eyes: [10, -6], head: 5 }} />
      <At x={170} y={1450}><Button c={PLUM} r={44} /></At><At x={262} y={1372}><Button c={SAGE} r={32} /></At>
    </Cloth>
  );
};
const Tag: React.FC = () => (
  <Cloth c={TEAL}>
    <Title a="Տարվան" b="անուն տուր" w={960} ink="#FFF8EC" />
    <At x={540} y={1100} r={-3}>
      <Felt d={box(940, 640, 64)} c={RED} /><Stitch d={box(904, 604, 50)} c="#F6B7A8" w={6} />
      <Txt y={-222} size={96} c="#FFF8EC">Ես 2027-ն եմ,</Txt><Txt y={-112} size={96} c="#FFF8EC">անունս՝</Txt>
      <g transform="translate(0,128)"><Felt d={box(840, 292, 30)} c={LINEN} small /><Stitch d="M-350,86H350" c="#B59B72" w={7} dash="24 18" />
        <Yarn d={smoothD([[-330, 60], [-270, -40], [-215, 44], [-160, -36], [-105, 46], [-52, -22], [2, 34], [60, 8]])} w={24} /><g transform="translate(150,-12) rotate(-14) scale(1.35)"><Needle /></g><Txt x={278} y={10} size={190} c={RED}>?</Txt></g>
    </At>
    <Man x={196} y={1708} s={1.05} pose={{ l: [-84, -318], r: [84, -318], smile: 1, eyes: [2, -9] }} />
    <At x={858} y={1510} r={12}><Button c={OCHRE} r={52} /></At><At x={742} y={1560}><Button c={SKY} r={36} /></At>
  </Cloth>
);
const NoList: React.FC = () => (
  <Cloth c="#BCD2DF">
    {[[90, 760], [980, 820], [70, 1180], [1010, 1240], [960, 330], [110, 330]].map(([x, y], i) => <At key={i} x={x} y={y} r={i * 25}><Snow r={24 + (i % 3) * 7} /></At>)}
    <Title a="Ցուցակ" b="մի՛ գրիր" w={800} sa={168} sb={146} />
    <Patch pts={[[-80, 1560], [220, 1520], [560, 1552], [840, 1524], [1180, 1560], [1180, 2050], [-80, 2050]]} c="#F4F7FA" s="#A9BFD0" m={[0.985, 0.95]} />
    <At x={492} y={1172} r={-3} s={0.9}><Sheet year="2027" /></At>
    <Yarn d={smoothD([[172, 800], [396, 1050], [604, 1270], [822, 1526]])} w={50} /><Yarn d={smoothD([[826, 784], [606, 1050], [396, 1276], [170, 1528]])} w={50} />
    <Man x={920} y={1650} s={1.3} pose={{ l: [-100, -176], r: [98, -176], scarf: RED, smile: 0.9, eyes: [-10, -4], head: -7 }} />
  </Cloth>
);
const Names: React.FC = () => (
  <Cloth c="#EDD3C6">
    <Title a="Ի՞նչ անուն ունի" b="քո 2027-ը" sa={108} sb={150} w={860} />
    <Patch pts={[[-80, 1560], [240, 1510], [560, 1552], [860, 1512], [1180, 1560], [1180, 2050], [-80, 2050]]} c={PLUM} m={[0.985, 0.95]} />
    <Yarn d={smoothD([[-60, 720], [120, 790], [330, 760], [560, 830], [800, 770], [1140, 830]])} w={28} />
    <Yarn d={smoothD([[1140, 1000], [900, 1060], [640, 1020], [380, 1090], [160, 1040], [-60, 1080]])} w={28} />
    <At x={300} y={866} r={-4}><Label text="Կարդալու տարի" w={530} h={150} size={50} /></At><At x={800} y={890} r={4}><Label text="Քնի տարի" w={420} h={150} size={62} c={NAVY} ink="#FFF3D6" /></At>
    <At x={300} y={1180} r={3}><Label text="Ընկերների տարի" w={530} h={150} size={47} c={SAGE} ink="#FFF8EC" /></At><At x={806} y={1172} r={-5}><Label text="? տարի" w={420} h={180} size={86} c={RED} ink="#FFF8EC" /></At>
    {[[112, 792, OCHRE], [470, 800, CLAY], [660, 806, SKY], [950, 794, OCHRE], [110, 1056, SKY], [480, 1056, OCHRE], [664, 1030, PLUM], [956, 1052, TEAL]].map(([x, y, c], i) => <At key={i} x={x as number} y={y as number}><Button c={c as string} r={27} /></At>)}
    <Man x={540} y={1628} s={1.12} pose={{ l: [-96, -176], r: [54, -262], smile: 0.5, eyes: [12, -9], head: 8 }} />
  </Cloth>
);
const LoopCover: React.FC = () => {
  const c: P2 = [560, 1130], r = 372, ring = Array.from({ length: 15 }, (_, i): P2 => { const a = Math.PI * 0.72 - (i / 14) * Math.PI * 2.06; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.98]; });
  return (
    <Cloth c="#D3DDC8">
      <Patch pts={[[700, 760], [900, 690], [1180, 760], [1180, 1080], [960, 1120], [760, 1000]]} c={SKY} m={[0.86, 0.8]} /><Patch pts={[[-80, 1590], [240, 1540], [560, 1580], [860, 1536], [1180, 1580], [1180, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.95]} />
      <Title a="Տարվան" b="անուն տուր" w={960} />
      <Yarn d={smoothD([[-60, 1700], [90, 1600], ...ring, [760, 1560], [960, 1600], [1140, 1520]])} w={46} />
      <Man x={556} y={806} s={1.36} rot={180} pose={{ l: [-92, -330], r: [92, -330], smile: 1, eyes: [2, 2] }} right={<g transform="rotate(12) scale(1.3)"><Book c={RED} w={74} h={92} /></g>} />
      <At x={1000} y={1486} r={-32} s={1.6}><Needle /></At>
    </Cloth>
  );
};
export const YearCover: React.FC<{ v: number }> = ({ v }) => (v === 1 ? <Yarn2027 /> : v === 2 ? <Tag /> : v === 3 ? <NoList /> : v === 4 ? <Names /> : <LoopCover />);
