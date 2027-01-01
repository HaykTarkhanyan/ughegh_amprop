// The frame of the 3D studio Shorts (DECISIONS #77): a full-frame scene under the same parts every Short has (CaptionsV2 on the
// word times, the subscribe end card, narration, sound effects), on the channel's shared layout (manim/layout.py, DECISIONS #73):
// title on top, the picture inside x 140-940, the source card at y 1150 right above the captions, captions from y 1270.
// Entry point: src/studio_index.tsx (its own, so these bundle and start without the other fifty compositions).
//
// A scene is a function of the timeline: { Scene, cues }. Titles and sources come from the beats (`screen`, `screen_small`); a
// scene that times them itself lists the beats in `ownTitle`.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Composition, Sequence, staticFile } from "remotion";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "../series/captions";
import { SubscribeEnd, endCardTiming, useT } from "../series/kit";
import { SubscribeOver, overTiming } from "./parts/subscribe";
import { LookCtx, lookOf } from "../series/looks";
import { Sfx } from "../series/sfx";
import type { Cue } from "../series/sfx";
import { FONT, pop, ramp } from "../theme";
import { clamp01 } from "./kit3";
import { SourceCard } from "./SourceCard";
import { COVER, setCover, setFull } from "./studio";
import { Guard, setLang, tr, withCues } from "../lang";
import type { Lang, Picture } from "../lang";
import type { Timeline } from "./SourceCard";

export const FPS = 30;
export const SOURCE_Y = 1118; // top of the card whose middle is at y 1150
export const CAP_TOP = 1270;
const FULL_CAP_TOP = 1320, FULL_SOURCE_Y = 1244; // full height: the captions lower (Aik, 2026-12-25), the source card still right above them
export type StudioDef = { id: string; short: string; raw: unknown; Scene: React.FC<{ S: Timeline }>; cues: (S: Timeline) => Cue[]; ownTitle?: string[]; bare?: (S: Timeline) => [number, number][]; classic?: boolean; page?: [string, string]; dimCaps?: (S: Timeline) => [number, number][]; capTop?: number; lang?: Lang; picture?: Picture; gloss?: Record<string, string>; card?: "over"; hold?: number }; // card: "over" = the subscribe card plays over the last words and the film ends 2 s after them (parts/subscribe.tsx, DECISIONS #104); lang, picture: src/lang.tsx; gloss: a second name under a word of the captions (CaptionsV2); capTop: top of the captions, only read by studioCompositionClear (default 1320)

// Full height (DECISIONS #87; Aik, 2026-12-25: "full height animations and captions are on top of them"): no veil, the picture's centre at y `cy`, everything `zoom` times
// larger, captions on the picture. The default; `classic: true` in a StudioDef keeps the cream area below (published before). Other numbers for a try: --props {"full":{"cy":840,"zoom":1.2,"cap":"pop"}}.
// cap: "pop" white with a dark outline, "plate" today's look on a cream box.
type Full = { cy: number; zoom: number; cap: "pop" | "plate"; top?: number };
const FULL: Full = { cy: 800, zoom: 1.15, cap: "pop" }; // the 800 px picture area becomes x 80-1000, y 340-1260
// the page behind scenes that draw no room of their own (`page` in the StudioDef: the colour at the top, the colour at the bottom); a plain cream frame looks empty at full height
const PAGE: [string, string] = ["#FFF7EE", "#F1D8BC"];
const pageOf = ([a, b]: [string, string]) => `radial-gradient(70% 36% at 50% 41%, rgba(255,255,255,0.75), rgba(255,255,255,0)), linear-gradient(180deg, ${a} 0%, ${a} 18%, ${b} 100%)`;
const POP_CAP = { style: "pop", ink: "#FFFFFF", hi: "#FFD43B", hiInk: "#FFD43B", shadow: "0 5px 14px rgba(46,41,51,0.45)", stroke: "#2E2933", strokeW: 13, grow: 0.03 } as const;
// cover pictures (tools/make_covers.py): the bare scene at one frame, no title, captions, sources or veil, its middle at y `cy`: --props {"cover":{"cy":1080}}
// a title in one or two lines ("line 1|line 2"), the last one on the highlighter, as manim's two_lines
export const Title: React.FC<{ text: string; on: number; y?: number; size?: number; t?: number; t0?: number }> = ({ text, on, y = 168, size = 74 }) => {
  if (on <= 0.01 || COVER.on) return null;
  const lines = tr(text).split("|");
  const fit = (s: string) => Math.min(size, 1190 / Math.max(1, s.length * 0.98));
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: y, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {lines.map((l, i) => (
        <div key={i} style={{ marginTop: i ? 10 : 0 }}>
          <span style={{ fontFamily: FONT, fontSize: fit(l), fontWeight: 900, color: "#2E2933", lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap",
            background: i === lines.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span>
        </div>
      ))}
    </div>
  );
};

const Texts: React.FC<{ S: Timeline; until: number; own: string[]; sourceY: number }> = ({ S, until, own, sourceY }) => {
  const t = useT();
  return (
    <>
      {S.beats.map((b) => {
        const end = Math.min(S.slotEnd(b.key, 0), until);
        const on = Math.min(b.start === 0 ? 1 : ramp(t, b.start + 0.1, 0.4), 1 - ramp(t, end - 0.25, 0.25));
        if (on <= 0) return null;
        return (
          <React.Fragment key={b.key}>
            {b.screen && !own.includes(b.key) ? <Title text={b.screen} on={on} /> : null}
            {b.screen_small ? <SourceCard text={b.screen_small} on={on} y={sourceY} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

const Unless: React.FC<{ spans: [number, number][]; children: React.ReactNode }> = ({ spans, children }) => {
  const t = useT();
  return spans.some(([a, b]) => t >= a && t < b) ? null : <>{children}</>;
};

// captions in a dim colour during these stretches (`dimCaps`): for a black picture in which nothing may be white (brown_light)
const DIM_CAP = { ...POP_CAP, ink: "#5B5148", hi: "#7A6A58", hiInk: "#7A6A58", stroke: "#000000", shadow: "none" } as const;
const Caps: React.FC<React.ComponentProps<typeof CaptionsV2> & { dim: [number, number][] }> = ({ dim, look, ...p }) => {
  const t = useT();
  return <CaptionsV2 {...p} look={dim.some(([a, b]) => t >= a && t < b) ? { ...look, cap: DIM_CAP } : look} />;
};

const load = (d: StudioDef) => {
  const S = withCues(loadTimeline(d.raw, d.short, "portrait_v2"), d);
  const EC = d.card === "over" ? overTiming(S.beats, d.hold) : { ...endCardTiming(S.beats), texts: endCardTiming(S.beats).from };
  return { S, EC, frames: Math.ceil(EC.total * FPS), silent: (d.raw as { narrator?: string }).narrator === "planned" };
};

export const studioComposition = (d: StudioDef) => {
  const { S, EC, frames, silent } = load(d);
  const L = lookOf("paper");
  const cues = d.cues(S);
  const bare = d.bare?.(S) ?? []; // stretches in which the scene has the whole frame: no captions, no veil, no source card
  // audioOnly: no picture, only the sound (resound.py puts it under a finished picture)
  const Short: React.FC<{ audioOnly?: boolean; cover?: { cy: number } | null; full?: Full | null }> = ({ audioOnly, cover, full }) => {
    setLang(d);
    if (full) setFull(full.cy, full.zoom);
    if (cover) { setCover(cover.cy); return <AbsoluteFill style={{ background: L.bg }}><d.Scene S={S} /></AbsoluteFill>; }
    return (
    <LookCtx.Provider value={L}>
      <Guard><AbsoluteFill style={{ background: full ? pageOf(d.page ?? PAGE) : L.bg }}>
        {audioOnly ? null : <d.Scene S={S} />}
        <Unless spans={bare}>
          {full ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 1120, bottom: 0, background: "linear-gradient(180deg, #FFF7EE00 0px, #FFF7EEE6 90px, #FFF7EE 130px)" }} />}
          <Texts S={S} until={EC.texts} own={d.ownTitle ?? []} sourceY={full ? FULL_SOURCE_Y : SOURCE_Y} />
          <Caps gloss={d.gloss} dim={d.dimCaps?.(S) ?? []} pages={S.pages} end={EC.captionsEnd} look={full?.cap === "pop" ? { ...L, cap: POP_CAP } : L} top={full ? full.top ?? FULL_CAP_TOP : CAP_TOP} plate={full?.cap === "plate" ? "rgba(255,247,238,0.9)" : undefined} />
        </Unless>
        <Sequence from={Math.round(EC.from * FPS)} name="end card">{d.card === "over" ? <SubscribeOver /> : <SubscribeEnd from={0} />}</Sequence>
        {silent ? null : <Audio src={staticFile(`${d.short}/${S.audio}`)} />}
        <Sfx cues={cues} />
      </AbsoluteFill></Guard>
    </LookCtx.Provider>
    );
  };
  return <Composition key={d.id} id={d.id} component={Short} defaultProps={{ audioOnly: false, cover: null, full: d.classic ? null : FULL }} durationInFrames={frames} fps={FPS} width={1080} height={1920} />;
};

// timing helpers for scenes: `during` is 1 between two times with soft edges; `beatOf` the running beat
export const during = (t: number, a: number, b: number, e = 0.3) => clamp01((t - a) / e) * clamp01((b - t) / e);
export { pop, ramp };
