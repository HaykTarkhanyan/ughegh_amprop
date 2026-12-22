// A test bench for the 3D studio (three/studio.tsx), not part of any Short: `node stills3.mjs --entry src/dev/index.tsx Bench 0 1 2`.
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Arrow3, INKY, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, walk } from "../three/studio";
import type { View } from "../three/studio";
import { Backpack, Escalator, Paving, Suitcase, TileFloor } from "../three/props3";
import "../theme";

const Bench: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = walk(t * 0.95);
  const view: View = { pos: [1.6, 1.5, 7.2], look: [0, 0.85, 0], fov: 30 };
  return (
    <AbsoluteFill style={{ background: "#FFF7EE" }}>
      <Studio view={view}>
        <Toy at={[-0.75, 0, 0]} yaw={Math.PI / 2} pose={{ ...w, lean: 0.1, face: { smile: -0.3, worry: 0.6, sweat: t } }} look={{ hair: "#3a2a22", top: "#F2A541" }} />
        <Toy at={[0.75, 0, 0.1]} yaw={-0.2} look={{ style: "bob", hair: "#7a3b2e", top: INKY.teal, legs: "#3B3642" }} pose={{ arms: [{ swing: 0.1, bend: 1.9, out: 0.5 }, {}], face: { open: 0.6, eyes: 1 }, head: { yaw: -0.3 } }} />
        <RBox at={[0, 0.36, -0.6]} size={[0.44, 0.6, 0.25]} r={0.06} mat={gloss(INKY.pink)} />
        <Seg a={[-0.12, 0.6, -0.6]} b={[-0.12, 1.0, -0.6]} r={0.012} mat={metal()} />
        <Seg a={[0.12, 0.6, -0.6]} b={[0.12, 1.0, -0.6]} r={0.012} mat={metal()} />
        <Seg a={[-0.13, 1.0, -0.6]} b={[0.13, 1.0, -0.6]} r={0.022} mat={clay(INKY.dark)} />
        <Arrow3 a={[0, 1.05, -0.6]} d={[0, 0.6, 0]} color={INKY.red} />
      </Studio>
      <Tag p={[0.75, 1.75, 0]} view={view} on={1}>Բարև</Tag>
    </AbsoluteFill>
  );
};
const Bench2: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = walk(t * 0.95);
  const view: View = { pos: [2.6, 1.7, 6.2], look: [0, 0.95, 0], fov: 30 };
  return (
    <AbsoluteFill style={{ background: "#FFF7EE" }}>
      <Studio view={view}>
        <TileFloor shift={t} nx={12} nz={8} center={[0, 0, -0.6]} />
        <Paving shift={t} from={-2} to={2} nz={4} />
        <Toy at={[-0.6, 0.02, -0.7]} yaw={Math.PI / 2} pose={{ ...w, lean: 0.22, face: { smile: -0.4, worry: 0.8, sweat: t } }} look={{ top: "#F2A541" }} onTorso={<Backpack />} />
        <Toy at={[0.75, 0, -1.3]} yaw={Math.PI / 2} pose={{ ...w, arms: [{ to: [-0.12, 0.88, -0.3] }, w.arms[1]] }} look={{ top: "#F2A541" }} />
        <Suitcase at={[0.1, 0, -1.2]} yaw={Math.PI / 2} tilt={0.55} roll={t} />
        <Suitcase at={[1.0, 0, 0.3]} yaw={-0.5} color={INKY.teal} />
      </Studio>
    </AbsoluteFill>
  );
};
const Bench3: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const view: View = { pos: [-0.6, 1.9, 7.4], look: [1.1, 1.15, 0], fov: 34 };
  return (
    <AbsoluteFill style={{ background: "#FFF7EE" }}>
      <Studio view={view} at={[1, 1, 0]} area={4}>
        <Escalator run={t * 0.5} />
        <Toy at={[0.25, 0.02, 0]} yaw={Math.PI / 2} pose={{ lean: 0.3, arms: [{ swing: -0.8, out: 0.9, bend: 0.4 }, { swing: 1.4, out: 0.8, bend: 0.3 }], face: { open: 0.7, brow: 0.8 } }} />
      </Studio>
    </AbsoluteFill>
  );
};
registerRoot(() => (
  <>
    <Composition id="Bench" component={Bench} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="Bench2" component={Bench2} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="Bench3" component={Bench3} durationInFrames={300} fps={30} width={1080} height={1920} />
  </>
));
