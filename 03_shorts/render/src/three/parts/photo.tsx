// A real photograph, full height, with drawings that stay on it: `focus` (a pixel of the photo) lies at screen (540, sy), one pixel of the photo is k pixels of the screen; children are SVG in
// the photo's own pixels, so a traced line keeps its place while the camera moves. `back`: the same photo behind it, large and dark, when the photo does not fill the frame. First used in stone_symphony.
import React from "react";
import { Img, staticFile } from "remotion";

export type Look2 = { x: number; y: number; k: number; sy?: number };
export const Photo: React.FC<{ src: string; w: number; h: number; look: Look2; back?: boolean; dim?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({ src, w, h, look, back, dim = 0, children, over }) => {
  const { x, y, k, sy = 760 } = look, left = 540 - x * k, top = sy - y * k;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#3A3733" }}>
      {back ? <Img src={staticFile(src)} style={{ position: "absolute", left: -400, top: -60, height: 2040, filter: "blur(26px) brightness(0.5)" }} /> : null}
      <Img src={staticFile(src)} style={{ position: "absolute", left, top, width: w * k, height: h * k }} />
      {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: "#1E1B1A", opacity: dim }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(0deg, rgba(30,27,26,0.62), rgba(30,27,26,0))" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform={`translate(${left} ${top}) scale(${k})`}>{children}</g></svg>
      {over}
    </div>
  );
};
export const onPhoto = (p: [number, number], l: Look2) => ({ x: 540 + (p[0] - l.x) * l.k, y: (l.sy ?? 760) + (p[1] - l.y) * l.k });
