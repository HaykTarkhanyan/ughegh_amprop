import { Composition, registerRoot } from "remotion";
import { OgrePortrait } from "./three/parts/portrait";

registerRoot(() => <Composition id="Portrait" component={OgrePortrait} width={1080} height={1920} fps={30} durationInFrames={1} />);
