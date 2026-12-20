// Every composition of the series. The zero-knowledge demos and the long video are 1920 x 1080 (DECISIONS #23); the
// Short is 1080 x 1920 (ZkShort, Codex review X59);
// their phase times are defaults until Hayk's narration gives the real beat times.
import React from "react";
import { Composition } from "remotion";
import "./theme";
import { BALLS_T, BallsScene } from "./zk/Balls";
import { DECK_T, DeckScene } from "./zk/Deck";
import { LONG_FPS, LONG_FRAMES, ZkLong } from "./zk/Long";
import { BAYES_FPS, BAYES_FRAMES, Bayes } from "./series/Bayes";
import { BOHRBEER_FPS, BOHRBEER_FRAMES, BohrBeer } from "./series/BohrBeer";
import { FR_FPS, FR_FRAMES, Friendship } from "./series/Friendship";
import { MAP_FPS, MAP_FRAMES, MapProjection } from "./series/MapProjection";
import { PS_FPS, PS_FRAMES, PaintedStatues } from "./series/PaintedStatues";
import { PETROV_FPS, PETROV_FRAMES, Petrov } from "./series/Petrov";
import { SURV_FPS, SURV_FRAMES, Survivorship, SurvivorshipFb } from "./series/Survivorship";
import { ES_FPS, ES_FRAMES, EnglishSpelling } from "./series/EnglishSpelling";
import { CP_FPS, CP_FRAMES, CryptoPaint } from "./series/CryptoPaint";
import { WEEK_FPS, WEEK_FRAMES, WeekSeven } from "./series/WeekSeven";
import { DIMINISHING_RETURNS_FPS, DIMINISHING_RETURNS_FRAMES, DiminishingReturns } from "./series/DiminishingReturns";
import { ANCHOR_FPS, ANCHOR_FRAMES, AnchoringWheel } from "./series/AnchoringWheel";
import { ARENI_SHOE_FPS, ARENI_SHOE_FRAMES, AreniShoe } from "./series/AreniShoe";
import { DM_FPS, DM_FRAMES, Dmanisi } from "./series/Dmanisi";
import { IKEA_FPS, IKEA_FRAMES, IkeaEffect } from "./series/IkeaEffect";
import { LEAP_YEARS_FPS, LEAP_YEARS_FRAMES, LeapYears } from "./series/LeapYears";
import { LUG_FPS, LUG_FRAMES, LuggageWheels } from "./series/LuggageWheels";
import { MASHTOTS_FPS, MASHTOTS_FRAMES, Mashtots } from "./series/Mashtots";
import { REG_FPS, REG_FRAMES, Regression } from "./series/Regression";
import { MANIM_FPS, MANIM_SHORTS, ManimShort } from "./series/ManimShort";
import { THREE_FPS, THREE_SHORTS, ThreeShort } from "./three/ThreeShort";
import { SHORT_FPS, SHORT_FRAMES, ZkShort } from "./zk/Short";
import { WALDO_T, WaldoScene } from "./zk/Waldo";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ZkDeck" component={DeckScene} durationInFrames={Math.round(DECK_T.end * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="ZkBalls" component={BallsScene} durationInFrames={Math.round(BALLS_T.end * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="ZkWaldo" component={WaldoScene} durationInFrames={Math.round(WALDO_T.end * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="ZkLong" component={ZkLong} durationInFrames={LONG_FRAMES} fps={LONG_FPS} width={1920} height={1080} />
    <Composition id="ZkShort" component={ZkShort} durationInFrames={SHORT_FRAMES} fps={SHORT_FPS} width={1080} height={1920} />
    <Composition id="BohrBeer" component={BohrBeer} durationInFrames={BOHRBEER_FRAMES} fps={BOHRBEER_FPS} width={1080} height={1920} />
    <Composition id="MapProjection" component={MapProjection} durationInFrames={MAP_FRAMES} fps={MAP_FPS} width={1080} height={1920} />
    <Composition id="Friendship" component={Friendship} durationInFrames={FR_FRAMES} fps={FR_FPS} width={1080} height={1920} />
    <Composition id="PaintedStatues" component={PaintedStatues} durationInFrames={PS_FRAMES} fps={PS_FPS} width={1080} height={1920} />
    <Composition id="Petrov" component={Petrov} durationInFrames={PETROV_FRAMES} fps={PETROV_FPS} width={1080} height={1920} />
    <Composition id="Survivorship" component={Survivorship} durationInFrames={SURV_FRAMES} fps={SURV_FPS} width={1080} height={1920} />
    <Composition id="SurvivorshipFb" component={SurvivorshipFb} durationInFrames={SURV_FRAMES} fps={SURV_FPS} width={1080} height={1920} />
    <Composition id="EnglishSpelling" component={EnglishSpelling} durationInFrames={ES_FRAMES} fps={ES_FPS} width={1080} height={1920} />
    <Composition id="CryptoPaint" component={CryptoPaint} durationInFrames={CP_FRAMES} fps={CP_FPS} width={1080} height={1920} />
    <Composition id="WeekSeven" component={WeekSeven} durationInFrames={WEEK_FRAMES} fps={WEEK_FPS} width={1080} height={1920} />
    <Composition id="Bayes" component={Bayes} durationInFrames={BAYES_FRAMES} fps={BAYES_FPS} width={1080} height={1920} defaultProps={{ look: "paper" }} />
    <Composition id="DiminishingReturns" component={DiminishingReturns} durationInFrames={DIMINISHING_RETURNS_FRAMES} fps={DIMINISHING_RETURNS_FPS} width={1080} height={1920} />
    <Composition id="AnchoringWheel" component={AnchoringWheel} durationInFrames={ANCHOR_FRAMES} fps={ANCHOR_FPS} width={1080} height={1920} />
    <Composition id="AreniShoe" component={AreniShoe} durationInFrames={ARENI_SHOE_FRAMES} fps={ARENI_SHOE_FPS} width={1080} height={1920} />
    <Composition id="Dmanisi" component={Dmanisi} durationInFrames={DM_FRAMES} fps={DM_FPS} width={1080} height={1920} />
    <Composition id="IkeaEffect" component={IkeaEffect} durationInFrames={IKEA_FRAMES} fps={IKEA_FPS} width={1080} height={1920} />
    <Composition id="LeapYears" component={LeapYears} durationInFrames={LEAP_YEARS_FRAMES} fps={LEAP_YEARS_FPS} width={1080} height={1920} />
    <Composition id="LuggageWheels" component={LuggageWheels} durationInFrames={LUG_FRAMES} fps={LUG_FPS} width={1080} height={1920} />
    <Composition id="Mashtots" component={Mashtots} durationInFrames={MASHTOTS_FRAMES} fps={MASHTOTS_FPS} width={1080} height={1920} />
    <Composition id="Regression" component={Regression} durationInFrames={REG_FRAMES} fps={REG_FPS} width={1080} height={1920} />
    {/* three.js Shorts (DECISIONS #71): planned silent timelines until the narration exists */}
    <Composition id="DepthTwoEyes" component={ThreeShort} durationInFrames={THREE_SHORTS.depth_two_eyes.frames} fps={THREE_FPS} width={1080} height={1920} defaultProps={{ short: "depth_two_eyes" as const }} />
    <Composition id="PlaneEars" component={ThreeShort} durationInFrames={THREE_SHORTS.plane_ears.frames} fps={THREE_FPS} width={1080} height={1920} defaultProps={{ short: "plane_ears" as const }} />
    <Composition id="TwoCubes" component={ThreeShort} durationInFrames={THREE_SHORTS.two_cubes.frames} fps={THREE_FPS} width={1080} height={1920} defaultProps={{ short: "two_cubes" as const }} />
    <Composition id="Simpson" component={ManimShort} durationInFrames={MANIM_SHORTS.simpson.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "simpson" as const }} />
    <Composition id="Waiting" component={ManimShort} durationInFrames={MANIM_SHORTS.waiting.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "waiting" as const }} />
    <Composition id="MontyHall" component={ManimShort} durationInFrames={MANIM_SHORTS.monty_hall.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "monty_hall" as const }} />
    <Composition id="LondonBombs" component={ManimShort} durationInFrames={MANIM_SHORTS.london_bombs.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "london_bombs" as const }} />
    <Composition id="BlindSpot" component={ManimShort} durationInFrames={MANIM_SHORTS.blind_spot.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "blind_spot" as const }} />
    <Composition id="GpsEinstein" component={ManimShort} durationInFrames={MANIM_SHORTS.gps_einstein.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "gps_einstein" as const }} />
    <Composition id="Microwave" component={ManimShort} durationInFrames={MANIM_SHORTS.microwave.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "microwave" as const }} />
    <Composition id="Qwerty" component={ManimShort} durationInFrames={MANIM_SHORTS.qwerty.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "qwerty" as const }} />
    <Composition id="Shazam" component={ManimShort} durationInFrames={MANIM_SHORTS.shazam.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "shazam" as const }} />
    <Composition id="BirthdayParadox" component={ManimShort} durationInFrames={MANIM_SHORTS.birthday_paradox.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "birthday_paradox" as const }} />
    <Composition id="SeasonsTilt" component={ManimShort} durationInFrames={MANIM_SHORTS.seasons_tilt.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "seasons_tilt" as const }} />
    <Composition id="MotionSickness" component={ManimShort} durationInFrames={MANIM_SHORTS.motion_sickness.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "motion_sickness" as const }} />
    <Composition id="DessertRoom" component={ManimShort} durationInFrames={MANIM_SHORTS.dessert_room.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "dessert_room" as const }} />
    <Composition id="SleepParalysis" component={ManimShort} durationInFrames={MANIM_SHORTS.sleep_paralysis.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "sleep_paralysis" as const }} />
    <Composition id="HypnicJerk" component={ManimShort} durationInFrames={MANIM_SHORTS.hypnic_jerk.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "hypnic_jerk" as const }} />
    <Composition id="FearTwoRoads" component={ManimShort} durationInFrames={MANIM_SHORTS.fear_two_roads.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "fear_two_roads" as const }} />
    <Composition id="MemDoorway" component={ManimShort} durationInFrames={MANIM_SHORTS.mem_doorway.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "mem_doorway" as const }} />
    <Composition id="MemFaceName" component={ManimShort} durationInFrames={MANIM_SHORTS.mem_face_name.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "mem_face_name" as const }} />
    <Composition id="MemFairShare" component={ManimShort} durationInFrames={MANIM_SHORTS.mem_fair_share.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "mem_fair_share" as const }} />
    <Composition id="MemCrashWord" component={ManimShort} durationInFrames={MANIM_SHORTS.mem_crash_word.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "mem_crash_word" as const }} />
    <Composition id="KidsTv" component={ManimShort} durationInFrames={MANIM_SHORTS.kids_tv.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "kids_tv" as const }} />
    <Composition id="NoiseCancelling" component={ManimShort} durationInFrames={MANIM_SHORTS.noise_cancelling.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "noise_cancelling" as const }} />
    <Composition id="SpicyFood" component={ManimShort} durationInFrames={MANIM_SHORTS.spicy_food.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "spicy_food" as const }} />
    <Composition id="GlassesLenses" component={ManimShort} durationInFrames={MANIM_SHORTS.glasses_lenses.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "glasses_lenses" as const }} />
    <Composition id="BullsCows" component={ManimShort} durationInFrames={MANIM_SHORTS.bulls_cows.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "bulls_cows" as const }} />
  </>
);
