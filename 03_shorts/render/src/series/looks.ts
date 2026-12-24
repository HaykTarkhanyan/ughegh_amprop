// Looks for the Shorts: one palette + drawing style per option, picked by the composition's `look` prop.
// Options round for own_voice, 2026-12-05 (Hayk: "i dont like this dark theme with yellow now i guess, lets iterate on
// few other options"). "dark" is the series look until a new one is chosen; "paper" follows the channel brand
// (assets/brand: cream paper, mint and yellow brush strokes, the pink / green / yellow characters).
import { createContext, useContext } from "react";
import { C } from "../theme";

export type CapStyle = "classic" | "pill" | "pop" | "marker";

export type Look = {
  id: string;
  bg: string; // CSS background of the whole frame
  vignette?: string; // CSS background drawn over the scene (under the captions)
  grid?: string; // optional CSS background-image drawn under the scene
  ink: string; // main text and outlines of UI
  dim: string; // secondary text
  faint: string; // axes, guide lines
  panel: string; // card fill
  panelLine: string; // card border
  air: string; // path 1: through the air (and the recording)
  bone: string; // path 2: through the bones (and "you")
  hot: string; // titles and emphasis
  onHot: string; // text and icons drawn on a hot fill
  head: string; // the head's fill
  headLine: string; // outlines of the drawings
  skin: string;
  lineW: number; // outline width in the drawings, px in the 620-wide head box
  rough: boolean; // hand-drawn: wobbly lines that "boil" a few times a second
  brush?: string; // brush-stroke colour behind titles (paper look)
  labelShadow: string; // text-shadow for labels on this background
  sticker?: string; // a light edge around the end card's mascot image, for dark looks where its dark lines vanish
  cap: { style: CapStyle; ink: string; hi: string; hiInk: string; shadow: string; stroke?: string; strokeW?: number; grow?: number; dimFuture?: number };
};

export const LOOKS: Record<string, Look> = {
  dark: {
    id: "dark", bg: `radial-gradient(ellipse 70% 60% at 50% 42%, rgba(242,168,0,0.07), transparent 70%), linear-gradient(180deg, ${C.bg2}, ${C.bg})`,
    vignette: "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55))",
    ink: C.ink, dim: C.dim, faint: "#5B6374", panel: "#1B1E25", panelLine: "#2B2F38",
    air: C.blue, bone: C.orange, hot: C.orange, onHot: C.bg, head: "#232733", headLine: "#3A4152", skin: "#D9B48F",
    lineW: 4, rough: false, labelShadow: "0 2px 4px rgba(0,0,0,0.9)",
    cap: { style: "classic", ink: C.ink, hi: C.orange, hiInk: C.bg, shadow: "0 2px 3px rgba(0,0,0,0.9), 0 4px 20px rgba(0,0,0,0.85)" },
  },
  paper: {
    id: "paper", bg: "#FFF7EE",
    ink: "#2E2933", dim: "#7D7482", faint: "#D8CEC4", panel: "#FFFFFF", panelLine: "#2E2933",
    air: "#1E9C8C", bone: "#EC5A92", hot: "#EC5A92", onHot: "#FFFFFF", head: "#C4EBDD", headLine: "#2E2933", skin: "#F7CBA6",
    lineW: 6, rough: true, brush: "#B3E3D4", labelShadow: "none",
    cap: { style: "marker", ink: "#2E2933", hi: "#FFD43B", hiInk: "#2E2933", shadow: "none" },
  },
  // For Manim Shorts drawn on the chalk background (manim/backgrounds.py, 2026-12-10 test): chalk-white captions with
  // a gold highlighter swipe (the board's YELLOW), the end card in the board's colours.
  chalk: {
    id: "chalk", bg: "#2E3D38",
    ink: "#F3F1E7", dim: "#AEB9B3", faint: "#8A9A93", panel: "#3A4A44", panelLine: "#F3F1E7", sticker: "#F3F1E7",
    air: "#5BCDBB", bone: "#E0558A", hot: "#FF8DB4", onHot: "#2E3D38", head: "#C4EBDD", headLine: "#F3F1E7", skin: "#F7CBA6",
    lineW: 6, rough: true, brush: "#3F7D6C", labelShadow: "none",
    cap: { style: "marker", ink: "#F3F1E7", hi: "#B8891E", hiInk: "#F3F1E7", shadow: "0 2px 6px rgba(0,0,0,0.35)" },
  },
  midnight: {
    id: "midnight", bg: "radial-gradient(ellipse 90% 55% at 50% 30%, #1D3C80 0%, rgba(29,60,128,0) 70%), linear-gradient(180deg, #0C1838, #070F24)",
    ink: "#F3F6FF", dim: "#93A3C9", faint: "#3A4E80", panel: "rgba(255,255,255,0.06)", panelLine: "rgba(255,255,255,0.18)",
    air: "#4CC9F0", bone: "#FF7A59", hot: "#FFD166", onHot: "#0C1838", head: "#1A2D60", headLine: "#6A86D0", skin: "#F2C7A5",
    lineW: 4, rough: false, labelShadow: "0 2px 8px rgba(0,0,20,0.8)",
    cap: { style: "pill", ink: "#FFFFFF", hi: "#FF7A59", hiInk: "#FFFFFF", shadow: "0 3px 12px rgba(0,0,0,0.55)" },
  },
  pop: {
    id: "pop", bg: "radial-gradient(circle at 85% 12%, #7E5BF3 0, rgba(126,91,243,0) 38%), radial-gradient(circle at 8% 88%, #4420B5 0, rgba(68,32,181,0) 45%), #5B30D8",
    ink: "#FFFFFF", dim: "#D3C7FF", faint: "#8D70F2", panel: "#4A22C4", panelLine: "#FFFFFF",
    air: "#6FF2D0", bone: "#FFD23F", hot: "#FFD23F", onHot: "#22105C", head: "#F3EDFF", headLine: "#22105C", skin: "#FFC9A8",
    lineW: 7, rough: false, labelShadow: "0 4px 0 #22105C",
    cap: { style: "pop", ink: "#FFFFFF", hi: "#FFD23F", hiInk: "#FFD23F", shadow: "0 6px 0 rgba(34,16,92,0.9)", stroke: "#22105C", dimFuture: 0.55 },
  },
  clean: {
    id: "clean", bg: "#F4F5F8",
    grid: "linear-gradient(rgba(20,30,60,0.055) 2px, transparent 2px), linear-gradient(90deg, rgba(20,30,60,0.055) 2px, transparent 2px)",
    ink: "#141922", dim: "#6A7282", faint: "#C6CCD7", panel: "#FFFFFF", panelLine: "#DCE0E8",
    air: "#2F6BFF", bone: "#FF5A36", hot: "#FF5A36", onHot: "#FFFFFF", head: "#E3E9F6", headLine: "#141922", skin: "#F3C9A8",
    lineW: 5, rough: false, labelShadow: "none",
    cap: { style: "pill", ink: "#141922", hi: "#2F6BFF", hiInk: "#FFFFFF", shadow: "none" },
  },
};

export const lookOf = (id: string): Look => {
  const l = LOOKS[id];
  if (!l) throw new Error(`unknown look "${id}"; one of ${Object.keys(LOOKS).join(", ")}`);
  return l;
};

export const LookCtx = createContext<Look>(LOOKS.dark);
export const useLook = () => useContext(LookCtx);
