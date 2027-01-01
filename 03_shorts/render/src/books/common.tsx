// Shared by the three look samples of the book channel (05_book_lover): the same opening of the film habit_21, 9.2 s, the same voice.
// Everything is a pure function of the time `t` (useT). Entry: src/books/index.tsx.
import React from "react";
import { Audio } from "@remotion/media";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../series/sfx";
import type { Cue } from "../series/sfx";

export const LEN = 9.2;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };
export const ramp = (t: number, at: number, d: number) => smooth((t - at) / d);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
// 0 to 1 with a small overshoot, exactly 1 after about 1.2 s
export const spring = (t: number, at: number, f = 9, z = 0.5) => { const x = t - at; return x <= 0 ? 0 : 1 - Math.exp(-f * z * x) * Math.cos(f * Math.sqrt(1 - z * z) * x); };
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const useT = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return f / fps; };

// when the voice says what (pauses measured with ffmpeg's silencedetect, words inside a phrase by their length)
export const SAY = { do: 0, habit: 1.45, heard: 3.07, ask: 4.24, where: 5.0, that: 5.6, nose: 7.0 };
export type Word = { w: string; at: number };
export const PHRASES: { from: number; to: number; words: Word[] }[] = [
  { from: 0, to: 1.4, words: [{ w: "21", at: 0 }, { w: "օր", at: 0.42 }, { w: "դիմացիր,", at: 0.68 }] },
  { from: 1.4, to: 3.0, words: [{ w: "ու", at: 1.45 }, { w: "սովորություն", at: 1.58 }, { w: "կդառնա։", at: 2.3 }] },
  { from: 3.0, to: 4.18, words: [{ w: "Լսած", at: 3.07 }, { w: "կլինես։", at: 3.4 }] },
  { from: 4.18, to: 6.9, words: [{ w: "Իսկ", at: 4.24 }, { w: "գիտե՞ս,", at: 4.45 }, { w: "որտեղից", at: 5.0 }, { w: "է", at: 5.45 }, { w: "այդ", at: 5.6 }, { w: "21-ը։", at: 5.78 }] },
  { from: 6.9, to: 8.9, words: [{ w: "Քթերից։", at: 7.0 }] },
];
export const phraseAt = (t: number) => PHRASES.find((p) => t >= p.from && t < p.to);

const wait = delayRender("Noto Serif Armenian");
export const SERIF = "BookSerif, 'Noto Serif Armenian', serif";
export const serifLoaded = new FontFace("BookSerif", `url(${staticFile("book_lover/NotoSerifArmenian-Variable.ttf")}) format("truetype")`, { weight: "100 900", stretch: "62.5% 100%" }).load()
  .then((f) => { document.fonts.add(f); continueRender(wait); }).catch((e) => cancelRender(e));

export const Voice: React.FC<{ cues: Cue[] }> = ({ cues }) => (<><Audio src={staticFile("book_lover/hook.wav")} /><Sfx cues={cues} /></>);
