// studioComposition with an end card of its own: in SubscribeEnd (series/kit.tsx) the brain covers the first letter of the button while it presses it and hops over it while it still fades (nozzle and vinyl drafts, 2026-12-26).
// Here the brain stands farther left and presses only the button's rim, and the button is gone before the hop. Same length, same sounds, same like. Full height only. First used in defibrillator.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Composition, Easing, Img, Sequence, staticFile } from "remotion";
import { loadTimeline } from "../zk/timeline";
import { CaptionsV2 } from "../series/captions";
import { LIKE_AT, endCardTiming, useT } from "../series/kit";
import { LookCtx, lookOf } from "../series/looks";
import { Sfx } from "../series/sfx";
import { FONT, lerp, pop, ramp } from "../theme";
import { clamp01 } from "./kit3";
import { SourceCard } from "./SourceCard";
import { SubscribeOver, overTiming } from "./parts/subscribe";
import { setCover, setFull } from "./studio";
import { FPS, Title } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import { Guard, setLang, tr, withCues } from "../lang";

const HEART = "M 0 12 C -16 -2 -14 -18 0 -10 C 14 -18 16 -2 0 12 Z", easeOut = Easing.out(Easing.cubic);
export const SubscribeEndClear: React.FC = () => {
  const k = useT(), L = lookOf("paper");
  const up = Math.min(1.08, pop(k, 0, 8, 0.55)), lean1 = ramp(k, 0.7, 0.3, easeOut) * (1 - ramp(k, 1.2, 0.3)), press1 = ramp(k, 0.95, 0.08) * (1 - ramp(k, 1.1, 0.15)), done = k >= 1.05;
  const hop = ramp(k, 1.75, 0.65, (x) => x), arc = Math.sin(Math.PI * hop) * 180, lean2 = ramp(k, 2.4, 0.2, easeOut) * (1 - ramp(k, 2.8, 0.3)), wave = k > 3.0 ? Math.sin((k - 3.0) * 12) * 6 : 0;
  const mx = lerp(lerp(52, 78, lean1), LIKE_AT.x - 300, hop) + 30 * lean2, my = lerp(lerp(1560, 1110, Math.min(1, up)), LIKE_AT.y - 70, hop) - arc + 10 * lean2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Sfx cues={[{ t: 0.05, name: "pop" }, { t: 0.95, name: "click" }, { t: 1.05, name: "ding" }, { t: 1.75, name: "swish" }, { t: 2.47, name: "click" }, { t: 2.55, name: "chime" }]} />
      <div style={{ position: "absolute", left: 440, top: 1250, opacity: clamp01(up * 2) * (1 - ramp(k, 1.65, 0.2)), transform: `scale(${(0.7 + 0.3 * Math.min(1, up)) * (1 - 0.06 * press1)})`, transformOrigin: "100% 50%" }}>
        <span style={{ display: "inline-block", padding: "18px 34px", borderRadius: 44, background: done ? L.panel : L.bone, border: `${L.lineW}px solid ${done ? L.faint : L.headLine}`, color: done ? L.dim : "#FFFFFF", fontFamily: FONT, fontSize: 42, fontWeight: 900, whiteSpace: "nowrap" }}>{tr(done ? "✓ Բաժանորդագրված" : "Բաժանորդագրվիր")}</span>
      </div>
      {k > 2.55 ? (
        <svg width={300} height={400} viewBox="-150 -300 300 400" style={{ position: "absolute", left: LIKE_AT.x - 150, top: LIKE_AT.y - 300, overflow: "visible" }}>
          <path d={HEART} fill={L.bone} stroke={L.headLine} strokeWidth={2.5} transform={`scale(${3.4 * Math.min(1.15, pop(k, 2.55, 10, 0.45))})`} opacity={1 - ramp(k, 3.2, 0.5)} />
          {[0, 1, 2].map((j) => { const f = ramp(k, 2.65 + j * 0.12, 0.9, (x) => x); return <path key={j} d={HEART} fill={L.bone} transform={`translate(${(j - 1) * 40 + 10 * Math.sin(f * 6 + j)} ${-60 - 180 * f}) scale(${1.1 - 0.4 * f})`} opacity={f > 0 ? 1 - f : 0} />; })}
        </svg>
      ) : null}
      <Img src={staticFile("brand/mascot.png")} style={{ position: "absolute", left: mx, top: my, width: 300, transform: `rotate(${lerp(-4, 12, Math.max(lean1, lean2)) + wave}deg)`, transformOrigin: "50% 90%" }} />
    </AbsoluteFill>
  );
};

const FULL = { cy: 800, zoom: 1.15 }; // as FULL in StudioShort.tsx
const CAP = { style: "pop", ink: "#FFFFFF", hi: "#FFD43B", hiInk: "#FFD43B", shadow: "0 5px 14px rgba(46,41,51,0.45)", stroke: "#2E2933", strokeW: 13, grow: 0.03 } as const;
export const studioCompositionClear = (d: StudioDef) => {
  const S = withCues(loadTimeline(d.raw, d.short, "portrait_v2"), d), EC = d.card === "over" ? overTiming(S.beats, d.hold) : { ...endCardTiming(S.beats), texts: endCardTiming(S.beats).from }, silent = (d.raw as { narrator?: string }).narrator === "planned", L = lookOf("paper"), cues = d.cues(S), own = d.ownTitle ?? [], [a, b] = d.page ?? ["#FFF7EE", "#F1D8BC"];
  const Texts: React.FC = () => { const t = useT(); return <>{S.beats.map((x) => { const end = Math.min(S.slotEnd(x.key, 0), EC.texts), on = Math.min(x.start === 0 ? 1 : ramp(t, x.start + 0.1, 0.4), 1 - ramp(t, end - 0.25, 0.25)); return on <= 0 ? null : <React.Fragment key={x.key}>{x.screen && !own.includes(x.key) ? <Title text={x.screen} on={on} /> : null}{x.screen_small ? <SourceCard text={x.screen_small} on={on} y={1244} /> : null}</React.Fragment>; })}</>; };
  const Short: React.FC<{ audioOnly?: boolean; cover?: { cy: number } | null }> = ({ audioOnly, cover }) => {
    setLang(d);
    setFull(FULL.cy, FULL.zoom);
    if (cover) { setCover(cover.cy); return <AbsoluteFill style={{ background: L.bg }}><d.Scene S={S} /></AbsoluteFill>; }
    return (
      <LookCtx.Provider value={L}>
        <Guard><AbsoluteFill style={{ background: `radial-gradient(70% 36% at 50% 41%, rgba(255,255,255,0.75), rgba(255,255,255,0)), linear-gradient(180deg, ${a} 0%, ${a} 18%, ${b} 100%)` }}>
          {audioOnly ? null : <d.Scene S={S} />}
          <Texts />
          <CaptionsV2 pages={S.pages} end={EC.captionsEnd} look={{ ...L, cap: CAP }} top={d.capTop ?? 1320} />
          <Sequence from={Math.round(EC.from * FPS)} name="end card">{d.card === "over" ? <SubscribeOver /> : <SubscribeEndClear />}</Sequence>
          {silent ? null : <Audio src={staticFile(`${d.short}/${S.audio}`)} />}
          <Sfx cues={cues} />
        </AbsoluteFill></Guard>
      </LookCtx.Provider>
    );
  };
  return <Composition key={d.id} id={d.id} component={Short} defaultProps={{ audioOnly: false, cover: null }} durationInFrames={Math.ceil(EC.total * FPS)} fps={FPS} width={1080} height={1920} />;
};
