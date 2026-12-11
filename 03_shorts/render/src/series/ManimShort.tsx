// Shorts whose picture is drawn in Manim (DECISIONS #42; 03_shorts/manim): the Manim video, copied to
// public/<short>/manim.mp4 by manim/publish.py, plays muted under the parts that already work here: CaptionsV2 on the
// aligned word times, the subscribe end card with the mascot, and the narration. The Manim scene reads the same
// timeline (beat and word times) and runs exactly as long as this composition (endCardTiming), so the two stay in sync.
// Sound effects: the scene marks them where it animates (paper.py ShortScene.sfx); publish.py collects them per Short
// into data/manim_sfx.json, played here by sfx.tsx (sounds and gains as in the Remotion Shorts).
import React from "react";
import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import SIMPSON from "../data/simpson.json";
import WAITING from "../data/waiting.json";
import MONTY_HALL from "../data/monty_hall.json";
import LONDON_BOMBS from "../data/london_bombs.json";
import BLIND_SPOT from "../data/blind_spot.json";
import GPS_EINSTEIN from "../data/gps_einstein.json";
import MICROWAVE from "../data/microwave.json";
import QWERTY from "../data/qwerty.json";
import SHAZAM from "../data/shazam.json";
import BIRTHDAY_PARADOX from "../data/birthday_paradox.json";
import SEASONS_TILT from "../data/seasons_tilt.json";
import MOTION_SICKNESS from "../data/motion_sickness.json";
import DESSERT_ROOM from "../data/dessert_room.json";
import SLEEP_PARALYSIS from "../data/sleep_paralysis.json";
import HYPNIC_JERK from "../data/hypnic_jerk.json";
import FEAR_TWO_ROADS from "../data/fear_two_roads.json";
import MEM_DOORWAY from "../data/mem_doorway.json";
import MEM_FACE_NAME from "../data/mem_face_name.json";
import MEM_FAIR_SHARE from "../data/mem_fair_share.json";
import MEM_CRASH_WORD from "../data/mem_crash_word.json";
import KIDS_TV from "../data/kids_tv.json";
import NOISE_CANCELLING from "../data/noise_cancelling.json";
import SPICY_FOOD from "../data/spicy_food.json";
import GLASSES_LENSES from "../data/glasses_lenses.json";
import BULLS_COWS from "../data/bulls_cows.json";
import MANIM_SFX from "../data/manim_sfx.json";
import MANIM_LOOKS from "../data/manim_looks.json";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "./captions";
import { SubscribeEnd, endCardTiming } from "./kit";
import { LookCtx, lookOf } from "./looks";
import { Sfx } from "./sfx";
import type { Cue } from "./sfx";

export const MANIM_FPS = 30;

const make = (tl: Parameters<typeof loadTimeline>[0], short: string) => {
  const S = loadTimeline(tl, short, "portrait_v2");
  const EC = endCardTiming(S.beats);
  return { S, EC, frames: Math.ceil(EC.total * MANIM_FPS) };
};

export const MANIM_SHORTS = {
  simpson: make(SIMPSON, "simpson"),
  waiting: make(WAITING, "waiting"),
  monty_hall: make(MONTY_HALL, "monty_hall"),
  london_bombs: make(LONDON_BOMBS, "london_bombs"),
  blind_spot: make(BLIND_SPOT, "blind_spot"),
  gps_einstein: make(GPS_EINSTEIN, "gps_einstein"),
  microwave: make(MICROWAVE, "microwave"),
  qwerty: make(QWERTY, "qwerty"),
  shazam: make(SHAZAM, "shazam"),
  birthday_paradox: make(BIRTHDAY_PARADOX, "birthday_paradox"),
  seasons_tilt: make(SEASONS_TILT, "seasons_tilt"),
  motion_sickness: make(MOTION_SICKNESS, "motion_sickness"),
  dessert_room: make(DESSERT_ROOM, "dessert_room"),
  sleep_paralysis: make(SLEEP_PARALYSIS, "sleep_paralysis"),
  hypnic_jerk: make(HYPNIC_JERK, "hypnic_jerk"),
  fear_two_roads: make(FEAR_TWO_ROADS, "fear_two_roads"),
  mem_doorway: make(MEM_DOORWAY, "mem_doorway"),
  mem_face_name: make(MEM_FACE_NAME, "mem_face_name"),
  mem_fair_share: make(MEM_FAIR_SHARE, "mem_fair_share"),
  mem_crash_word: make(MEM_CRASH_WORD, "mem_crash_word"),
  kids_tv: make(KIDS_TV, "kids_tv"),
  noise_cancelling: make(NOISE_CANCELLING, "noise_cancelling"),
  spicy_food: make(SPICY_FOOD, "spicy_food"),
  glasses_lenses: make(GLASSES_LENSES, "glasses_lenses"),
  bulls_cows: make(BULLS_COWS, "bulls_cows"),
};
export type ManimShortId = keyof typeof MANIM_SHORTS;

// look: the caption and end-card look; default from data/manim_looks.json (written by manim/publish.py for Shorts drawn
// on a dark background such as chalk), else "paper". video: another picture under the same captions, e.g.
// --props='{"short":"noise_cancelling","look":"chalk","video":"bg_tests/noise_cancelling_chalk.mp4"}' to try a background
// without replacing public/<short>/manim.mp4.
export const ManimShort: React.FC<{ short: ManimShortId; look?: string; video?: string }> = ({ short, look, video }) => {
  const { S, EC } = MANIM_SHORTS[short];
  const L = lookOf(look ?? (MANIM_LOOKS as Record<string, string>)[short] ?? "paper");
  return (
    <LookCtx.Provider value={L}>
      <AbsoluteFill style={{ background: L.bg }}>
        <Video muted src={staticFile(video ?? `${short}/manim.mp4`)} />
        <Sequence from={Math.round(EC.from * MANIM_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
        <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={L} />
        <Audio src={staticFile(`${short}/${S.audio}`)} />
        <Sfx cues={((MANIM_SFX as Record<string, Cue[]>)[short] ?? [])} />
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
