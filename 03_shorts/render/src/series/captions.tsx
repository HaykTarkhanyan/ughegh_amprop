// Word-by-word captions for the 9:16 Shorts (box x 200-880, top fixed at y 1190, up to three lines growing down into
// the empty bottom, weight 650, soft shadow; DECISIONS #31). Page grouping and sizes come from the portrait profile in
// tools/build_timeline.py, which measures at exactly the size drawn here; a page stays up until the next one starts,
// at most 0.5 s after its last word.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, pop } from "../theme";
import type { Page } from "../zk/timeline";
import type { Look } from "./looks";

export const PortraitCaptions: React.FC<{ pages: Page[]; end: number; hi?: string }> = ({ pages, end, hi = C.orange }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const i = pages.findIndex((p, k) => t >= p.start - 0.05 && t < (pages[k + 1] ? Math.min(pages[k + 1].start - 0.05, p.end + 0.5) : end - 0.3));
  if (i < 0) return null;
  const page = pages[i];
  const pop = interpolate(t, [page.start - 0.05, page.start + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 200, width: 680, top: 1190, textAlign: "center", opacity: pop }}>
      {page.words.map((w, k) => (
        <span key={k} style={{ display: "inline-block", margin: "0 12px", fontFamily: FONT, fontSize: page.size, fontWeight: 650, lineHeight: 1.15, color: t >= w.start && t < w.end ? hi : C.ink, textShadow: "0 2px 3px rgba(0,0,0,0.9), 0 4px 20px rgba(0,0,0,0.85)" }}>{w.w}</span>
      ))}
    </div>
  );
};

// Captions for the portrait_v2 profile (tools/build_timeline.py): one size (80 px, weight 750) on every page except a
// single word wider than the box, at most two lines, top fixed at y 1210, box x 160-920 (own_voice options round,
// 2026-12-05; moved down from 1150 the same night, Hayk: "maybe move the subtitles a bit below"). The word being spoken stands out in the look's style: "pill" (a rounded box behind it), "pop" (colour
// and a small spring zoom, outlined text, words still to come dimmed), "marker" (a highlighter swipe under it) or
// "classic" (colour only). Spacing is margin only and highlights are drawn behind the word without changing its box,
// so the drawn lines are the lines build_timeline.py measured. The highlight stays on a word until the next one starts.
// gloss: a word in lower case -> a second name for it, set small under the word («խումհար» with «պախմել»); it is not spoken
export const CaptionsV2: React.FC<{ pages: Page[]; end: number; look: Look; top?: number; plate?: string; gloss?: Record<string, string> }> = ({ pages, end, look, top = 1210, plate, gloss }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const i = pages.findIndex((p, k) => t >= p.start - 0.05 && t < (pages[k + 1] ? Math.min(pages[k + 1].start - 0.05, p.end + 0.5) : end - 0.3));
  if (i < 0) return null;
  const page = pages[i];
  const cs = look.cap;
  const appear = interpolate(t, [page.start - 0.05, page.start + 0.07], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let cur = -1;
  page.words.forEach((w, k) => {
    if (t >= w.start - 0.02) cur = k;
  });
  return (
    <div style={{ position: "absolute", left: 160, width: 760, top, textAlign: "center", opacity: appear, transform: `translateY(${(1 - appear) * 16}px)` }}>
      {plate ? <div style={{ position: "absolute", inset: "-14px 0 -18px", borderRadius: 34, background: plate, zIndex: -2 }} /> : null}
      {page.words.map((w, k) => {
        const on = k === cur;
        const kIn = on ? Math.min(1, Math.max(0, (t - w.start + 0.02) / 0.1)) : 0;
        const style: React.CSSProperties = {
          position: "relative", display: "inline-block", margin: "0 14px", fontFamily: FONT, fontSize: page.size, fontWeight: 750,
          lineHeight: 1.15, color: cs.ink, textShadow: cs.shadow, opacity: k > cur ? (cs.dimFuture ?? 1) : 1,
        };
        let behind: React.ReactNode = null;
        const also = gloss?.[w.w.toLowerCase().replace(/[^\p{L}]/gu, "")];
        if (gloss) style.verticalAlign = "top";
        if (cs.style === "pill") {
          style.color = on ? cs.hiInk : cs.ink;
          if (on) style.textShadow = "none";
          behind = <span style={{ position: "absolute", left: -14, right: -14, top: "4%", bottom: "-2%", borderRadius: 22, background: cs.hi, zIndex: -1, opacity: kIn, transform: `scale(${0.88 + 0.12 * kIn})` }} />;
        } else if (cs.style === "marker") {
          behind = <span style={{ position: "absolute", left: -10, top: "50%", height: "42%", width: `calc((100% + 20px) * ${kIn})`, borderRadius: 10, background: cs.hi, zIndex: -1, transform: "rotate(-1.5deg)" }} />;
        } else if (cs.style === "pop") {
          style.color = on ? cs.hi : cs.ink;
          style.WebkitTextStroke = `${cs.strokeW ?? 8}px ${cs.stroke ?? "#000"}`;
          style.paintOrder = "stroke fill";
          style.transform = `scale(${on ? 1 + (cs.grow ?? 0.07) * Math.min(1.2, pop(t, w.start - 0.02, 16, 0.45)) : 1})`;
        } else {
          style.color = on ? cs.hi : cs.ink;
        }
        return (
          <span key={k} style={style}>
            {behind}
            {w.w}
            {also ? <span style={{ display: "block", fontSize: page.size * 0.6, lineHeight: 1.1, marginTop: -4, WebkitTextStroke: cs.style === "pop" ? `${Math.round((cs.strokeW ?? 8) * 0.65)}px ${cs.stroke ?? "#000"}` : undefined }}>({also})</span> : null}
          </span>
        );
      })}
    </div>
  );
};
