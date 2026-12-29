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
import { BLIND_SPOT } from "./three/BlindSpot3D";
import { DESSERT } from "./three/Dessert";
import { HANGOVER } from "./three/Hangover3D";
import { HYPNIC } from "./three/Hypnic";
import { LEAP_YEARS } from "./three/LeapYears3D";
import { SEASONS } from "./three/Seasons3D";
import { AMBERD_ROAD } from "./three/AmberdRoad3D";
import { SHIP_UPHILL } from "./three/ShipUphill3D";
import { DEFIBRILLATOR } from "./three/Defibrillator3D";
import { studioCompositionClear } from "./three/StudioShortClear";
import { DOOR_LOCK } from "./three/DoorLock3D";
import { VINYL_PLAYER } from "./three/VinylPlayer3D";
import { FUEL_NOZZLE } from "./three/FuelNozzle3D";
import { SOUND_SIDE } from "./three/SoundSide";
import { TICKLE } from "./three/Tickle";
import { FEAR_TWO_ROADS } from "./three/FearTwoRoads3D";
import { MEM_DOORWAY } from "./three/Doorway3D";
import { MONTY_HALL } from "./three/MontyHall3D";
import { SLEEP_PARALYSIS } from "./three/SleepParalysis3D";
import { GPS_EINSTEIN } from "./three/Gps3D";
import { MICROWAVE } from "./three/Microwave3D";
import { SHAZAM } from "./three/Shazam3D";
import { LONDON_BOMBS } from "./three/LondonBombs3D";
import { MEM_FAIR_SHARE } from "./three/FairShare3D";
import { BAYES_TEST } from "./three/Bayes3D";
import { QWERTY } from "./three/Qwerty3D";
import { MEM_FACE_NAME } from "./three/FaceName3D";
import { SIMPSON } from "./three/Simpson3D";
import { EARWORM } from "./three/Earworm3D";
import { WAITING } from "./three/Waiting3D";
import { SPOTIFY_SHUFFLE } from "./three/Shuffle3D";
import { MAMA_WORDS } from "./three/MamaWords3D";
import { BIRTHDAY_PARADOX } from "./three/Birthday3D";
import { MEM_CRASH_WORD } from "./three/CrashWord3D";
import { BLOOD_PRESSURE } from "./three/BloodPressure3D";
import { YEAR_THEME } from "./three/YearTheme";
import { WIZZ_AIR } from "./three/WizzAir3D";
import { RIVAL_SHOPS } from "./three/RivalShops3D";
import { PIRATE_PATCH } from "./three/PiratePatch3D";
import { BOREDOM } from "./three/Boredom";
import { DIMINISHING } from "./three/Diminishing";
import { CLOSEST_PLANET } from "./three/ClosestPlanet3D";
import { ROLLING_COIN } from "./three/RollingCoin3D";
import { STONE_SYMPHONY } from "./three/StoneSymphony3D";
import { RICE_COOKER } from "./three/RiceCooker3D";
import { LIFE_EXPECTANCY } from "./three/LifeExpectancy3D";
import { ARMENIA_INTERNET } from "./three/ArmeniaInternet3D";
import { SNOWMAN_COAT } from "./three/SnowmanCoat3D";
import { TWINKLING_LIGHTS } from "./three/TwinklingLights3D";
import { BANK_CARD } from "./three/BankCard3D";
import { MIRROR_FLIP } from "./three/MirrorFlip3D";
import { PAPER_FOLD } from "./three/PaperFold3D";
import { SMALL_PLACES } from "./three/SmallPlaces3D";

registerRoot(() => <>{[
  BRAIN_FREEZE, MINT_COLD, LUGGAGE, ESCALATOR, STAIN, SNOW_QUIET, TRAIN_EYES, HAND_DRYER, WRINKLED, TWO_EYES, PLANE_EARS, TWO_CUBES,
  BLIND_SPOT, DESSERT, HANGOVER, HYPNIC, LEAP_YEARS, SEASONS, SOUND_SIDE, TICKLE,
  FEAR_TWO_ROADS, MEM_DOORWAY, MONTY_HALL, SLEEP_PARALYSIS, GPS_EINSTEIN, MICROWAVE, SHAZAM,
  LONDON_BOMBS, MEM_FAIR_SHARE, BAYES_TEST, QWERTY, MEM_FACE_NAME, SIMPSON, EARWORM, WAITING, SPOTIFY_SHUFFLE, MAMA_WORDS, BIRTHDAY_PARADOX, MEM_CRASH_WORD, AMBERD_ROAD, BLOOD_PRESSURE, FUEL_NOZZLE, VINYL_PLAYER, DOOR_LOCK, SHIP_UPHILL, WIZZ_AIR, RIVAL_SHOPS, PIRATE_PATCH, CLOSEST_PLANET, ROLLING_COIN, STONE_SYMPHONY, RICE_COOKER, LIFE_EXPECTANCY, ARMENIA_INTERNET, SNOWMAN_COAT, TWINKLING_LIGHTS, BANK_CARD, MIRROR_FLIP, PAPER_FOLD, SMALL_PLACES,
].map(studioComposition)}{studioCompositionClear(DEFIBRILLATOR)}{studioCompositionClear(BOREDOM)}{studioCompositionClear(DIMINISHING)}{studioCompositionClear(YEAR_THEME)}</>);
