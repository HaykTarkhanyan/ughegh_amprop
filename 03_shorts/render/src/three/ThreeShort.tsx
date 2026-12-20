// Shorts whose picture is drawn with three.js (DECISIONS #71): a scene component renders into @remotion/three's
// ThreeCanvas, driven only by the Remotion frame, under the same parts the Manim Shorts use (ManimShort.tsx): CaptionsV2
// on the word times, the subscribe end card, the narration and the sound effects. The beat's `screen` text is drawn as a
// title and its `screen_small` as a source line here, so the scenes only draw the picture.
//
// Narration: a timeline written by tools/plan_timeline.py ("narrator": "planned") has no audio yet, so nothing is played
// and the draft renders silent. tools/build_timeline.py + render/sync_short.py replace it with the voiced timeline, and
// the scene follows the new beat and word times without edits.
//
// Render (WebGL): add --gl=angle on a desktop, --gl=swangle on a machine without a GPU (render/README.md).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import DEPTH_TWO_EYES from "../data/depth_two_eyes.json";
import PLANE_EARS from "../data/plane_ears.json";
import TWO_CUBES from "../data/two_cubes.json";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "../series/captions";
import { SubscribeEnd, TitleBar, endCardTiming, useT } from "../series/kit";
import { LookCtx, lookOf } from "../series/looks";
import { Sfx } from "../series/sfx";
import type { Cue } from "../series/sfx";
import { FONT, ramp } from "../theme";
import { CAPTION_TOP, clamp01 } from "./kit3";
import { DepthTwoEyes, depthCues } from "./DepthTwoEyes";
import { PlaneEars, earCues } from "./PlaneEars";
import { TwoCubes, cubeCues } from "./TwoCubes";

export const THREE_FPS = 30;
export type Timeline = ReturnType<typeof loadTimeline>;
export type SceneProps = { S: Timeline };

const make = (raw: unknown, short: string, Scene: React.FC<SceneProps>, cues: (S: Timeline) => Cue[]) => {
  const S = loadTimeline(raw, short, "portrait_v2");
  const EC = endCardTiming(S.beats);
  const planned = (raw as { narrator?: string }).narrator === "planned";
  return { S, EC, Scene, cues: cues(S), planned, frames: Math.ceil(EC.total * THREE_FPS) };
};

export const THREE_SHORTS = {
  depth_two_eyes: make(DEPTH_TWO_EYES, "depth_two_eyes", DepthTwoEyes, depthCues),
  plane_ears: make(PLANE_EARS, "plane_ears", PlaneEars, earCues),
  two_cubes: make(TWO_CUBES, "two_cubes", TwoCubes, cubeCues),
};
export type ThreeShortId = keyof typeof THREE_SHORTS;

// The "citation" format Hayk asked for on every Short: the source as a small white card with a paper icon. A port of
// manim/brain_kit.py src_pill (26 px ink, weight 750, a 30 px teal sheet icon, no tab on the left).
export const SourceCard: React.FC<{ text: string; on: number; y?: number }> = ({ text, on, y = 360 }) =>
  on <= 0 ? null : (
    <div style={{ position: "absolute", left: 60, width: 960, top: y, display: "flex", justifyContent: "center", opacity: clamp01(on * 1.5), transform: `translateY(${(1 - clamp01(on)) * 12}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, maxWidth: 900, padding: "9px 20px", background: "#FFFFFF", border: "3.5px solid #56B5AB", borderRadius: 22 }}>
        <svg width={22} height={30} viewBox="-12 -16 24 32" style={{ flex: "none" }}>
          <path d="M -11 -15 L 5 -15 L 11 -9 L 11 15 L -11 15 Z" fill="#FFFFFF" stroke="#1E9C8C" strokeWidth={3} strokeLinejoin="round" />
          <path d="M 5 -15 L 5 -9 L 11 -9 Z" fill="#8FCEC6" stroke="#1E9C8C" strokeWidth={2} strokeLinejoin="round" />
          {[-3, 3, 9].map((yy) => <line key={yy} x1={-6} y1={yy} x2={6} y2={yy} stroke="#1E9C8C" strokeWidth={2.5} strokeLinecap="round" />)}
        </svg>
        <span style={{ fontFamily: FONT, fontSize: 26, fontWeight: 750, color: "#2E2933", lineHeight: 1.2, textAlign: "center" }}>{text}</span>
      </div>
    </div>
  );

// a title shrinks to fit inside its 800 px brush on one line (a letter is up to 0.68 of the size wide), never under 34 px
const titleSize = (text: string) => Math.max(34, Math.min(54, 1120 / Math.max(1, text.length)));

// each beat's screen text as a title (y 190) and its source as a card under it; frame 0 shows the first beat's title
// (the thumbnail)
const BeatTexts: React.FC<{ S: Timeline; until: number }> = ({ S, until }) => {
  const t = useT();
  return (
    <>
      {S.beats.map((b) => {
        const end = Math.min(S.slotEnd(b.key, 0), until);
        const fadeIn = b.start === 0 ? 1 : ramp(t, b.start, 0.4);
        const on = Math.min(fadeIn, 1 - ramp(t, end - 0.3, 0.3));
        if (on <= 0) return null;
        return (
          <React.Fragment key={b.key}>
            {b.screen ? <TitleBar y={190} size={titleSize(b.screen)} on={on}>{b.screen}</TitleBar> : null}
            {b.screen_small ? <SourceCard text={b.screen_small} on={on} y={b.screen ? 300 : 230} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

export const ThreeShort: React.FC<{ short: ThreeShortId }> = ({ short }) => {
  const { S, EC, Scene, cues, planned } = THREE_SHORTS[short];
  const L = lookOf("paper");
  return (
    <LookCtx.Provider value={L}>
      <AbsoluteFill style={{ background: L.bg }}>
        <Scene S={S} />
        <BeatTexts S={S} until={EC.from} />
        <Sequence from={Math.round(EC.from * THREE_FPS)} name="end card"><SubscribeEnd from={0} /></Sequence>
        <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={L} top={CAPTION_TOP} />
        {planned ? null : <Audio src={staticFile(`${short}/${S.audio}`)} />}
        <Sfx cues={cues} />
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
