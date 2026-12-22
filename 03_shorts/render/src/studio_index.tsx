// Entry point of the 3D studio Shorts (DECISIONS #77): npx remotion render src/studio_index.tsx <Id> ...
import { registerRoot } from "remotion";
import "./theme";
import { studioComposition } from "./three/StudioShort";
import { BRAIN_FREEZE } from "./three/BrainFreeze";
import { ESCALATOR } from "./three/EscalatorStop";
import { LUGGAGE } from "./three/Luggage";
import { MINT_COLD } from "./three/MintCold";
import { STAIN } from "./three/StainSpot";

registerRoot(() => <>{[BRAIN_FREEZE, MINT_COLD, LUGGAGE, ESCALATOR, STAIN].map(studioComposition)}</>);
