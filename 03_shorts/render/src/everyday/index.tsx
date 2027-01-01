// The style samples of Everyday Science. Look and render: 04_everyday_science/styles/README.md
import React from "react";
import { Composition } from "remotion";
import { DUR, FPS, H, W } from "./common";
import { Collage } from "./Collage";
import { Print } from "./Print";
import { Scan } from "./Scan";
import { Table } from "./Table";

const S: [string, React.FC][] = [["EsTable", Table], ["EsScan", Scan], ["EsCollage", Collage], ["EsPrint", Print]];
export const Root: React.FC = () => <>{S.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={DUR} fps={FPS} width={W} height={H} />)}</>;
