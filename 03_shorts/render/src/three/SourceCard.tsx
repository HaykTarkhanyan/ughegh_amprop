// The source card of every 3D Short, in a file of its own so the studio Shorts do not pull in the other compositions' data.
import React from "react";
import type { loadTimeline } from "../zk/timeline";
import { FONT } from "../theme";
import { clamp01 } from "./kit3";

export type Timeline = ReturnType<typeof loadTimeline>;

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
