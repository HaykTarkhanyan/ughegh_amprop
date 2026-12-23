// Labels beyond the kit's `Tag`: `Num` plain text pinned to a 3D point, `Stamp` a rotated rubber stamp, `Call` a tag with a line to the thing it names.
// First used in snow_quiet and wrinkled_fingers.
import React from "react";
import { FONT, lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { screenOf, H, Tag, W } from "../studio";
import type { View } from "../studio";

// plain figures on the ruler, no frame
export const Num: React.FC<{ p: V3; view: View; on: number; size?: number; children: React.ReactNode; color?: string }> = ({ p, view, on, size = 34, children, color = "#2E2933" }) => {
  if (on <= 0.02) return null;
  const s = screenOf(p, view);
  return <div style={{ position: "absolute", left: s.x, top: s.y, transform: "translate(-50%,-50%)", opacity: clamp01(on), fontFamily: FONT, fontWeight: 850, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</div>;
};
export const Stamp: React.FC<{ x: number; y: number; on: number; color: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, on, color, size = 62, rot = -11, children }) => {
  if (on <= 0.01) return null;
  const k = clamp01(on);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.1, 1, k)})`, opacity: clamp01(k * 1.6), fontFamily: FONT, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16, padding: "4px 24px 8px", background: "#FFFFFFD9", whiteSpace: "nowrap", letterSpacing: 1 }}>{children}</div>;
};

// a label at (x, y) with a short line to its part
export const Call: React.FC<{ p: V3; view: View; x: number; y: number; on: number; bg: string; ink?: string; size?: number; children: React.ReactNode }> = ({ p, view, x, y, on, bg, ink, size = 46, children }) => {
  if (on <= 0.02) return null;
  const s = screenOf(p, view);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on * 1.5) }}><line x1={x} y1={y} x2={lerp(x, s.x, clamp01(on))} y2={lerp(y, s.y, clamp01(on))} stroke="#2E2933" strokeWidth={6} strokeLinecap="round" /><circle cx={s.x} cy={s.y} r={10 * clamp01(on)} fill="#2E2933" /></svg>
      <Tag x={x} y={y} on={on} bg={bg} ink={ink} size={size}>{children}</Tag>
    </>
  );
};
