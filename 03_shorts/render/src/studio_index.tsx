// Entry point of the 3D studio Shorts (DECISIONS #77): npx remotion render src/studio_index.tsx <Id> ...
import { registerRoot } from "remotion";
import "./theme";
import { studioComposition } from "./three/StudioShort";
import { BRAIN_FREEZE } from "./three/BrainFreeze";
import { ESCALATOR } from "./three/EscalatorStop";
import { LUGGAGE } from "./three/Luggage";
import { MINT_COLD } from "./three/MintCold";
import { STAIN } from "./three/StainSpot";
import { HAND_DRYER } from "./three/HandDryer";
import { SNOW_QUIET } from "./three/SnowQuiet";
import { TRAIN_EYES } from "./three/TrainEyes";
import { WRINKLED } from "./three/WrinkledFingers";
import { PLANE_EARS } from "./three/PlaneEars3D";
import { TWO_CUBES } from "./three/TwoCubes3D";
import { TWO_EYES } from "./three/TwoEyes";

registerRoot(() => <>{[BRAIN_FREEZE, MINT_COLD, LUGGAGE, ESCALATOR, STAIN, SNOW_QUIET, TRAIN_EYES, HAND_DRYER, WRINKLED, TWO_EYES, PLANE_EARS, TWO_CUBES].map(studioComposition)}</>);
