// The language of a film (DECISIONS #100; tools/lang.py on the Python side). An Armenian film passes through here untouched.
//
// A film made in English has `lang: "en"` in its StudioDef and English words in its scene. A film in both languages has ONE scene, written in Armenian; its English version is
// inEnglish(DEF, RAW, PICTURE), where PICTURE is src/data/<short>_en.picture.json:
//   { "of": "<short>", "cues": { "hook|պնդանում": "hardens", "heat|հետ|0": "back|1" }, "texts": { "դեռ հեղուկ է": "still liquid", "# փորձ": "# tries" } }
//   cues   the word that starts each movement, S.at("hook", "պնդանում"), and the word of the English script that takes its place ("back|1": the second word that starts with "back")
//   texts  every word in the picture; # stands for a number that the scene counts
// Nothing is guessed: a cue word or a text without its English stops the render, and so does any Armenian letter that still reaches the picture (`Guard`, and the canvas below).
import React, { useEffect, useRef } from "react";
import { cancelRender } from "remotion";
import type { StudioDef } from "./three/StudioShort";
import type { loadTimeline } from "./zk/timeline";

export type Lang = "hy" | "en";
export type Picture = { of: string; cues: Record<string, string>; texts: Record<string, string> };
type Timeline = ReturnType<typeof loadTimeline>;

const ARMENIAN = /[\u0531-\u058F]/;
// the parts every film shares
const SHARED: Record<string, string> = { "Բաժանորդագրվիր": "Subscribe", "✓ Բաժանորդագրված": "✓ Subscribed" };
let now: { lang: Lang; film: string; picture?: Picture } = { lang: "hy", film: "" };

export const isEnglish = () => now.lang === "en";

// 2,5 -> 2.5 and 1 000 000 -> 1,000,000: the Armenian way of writing numbers in a scene
const numbers = (s: string) => s.replace(/(\d)[  ](?=\d{3}(?!\d))/g, "$1,").replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2");

export const tr = (s: string): string => {
  if (now.lang === "hy") return s;
  const T = now.picture?.texts ?? {}, own = T[s] ?? SHARED[s];
  if (own !== undefined) return own;
  if (ARMENIAN.test(s)) {
    const found: string[] = [], key = s.replace(/\d+(?:[ ,.]\d+)*/g, (n) => { found.push(numbers(n)); return "#"; });
    if (found.length && T[key] !== undefined) return T[key].replace(/#/g, () => found.shift() ?? "");
    throw new Error(`${now.film}: no English for "${s}" (texts in src/data/${now.film}.picture.json)`);
  }
  return now.picture ? numbers(s) : s;
};

// the children of a label: "{n} փորձ" arrives in two pieces and is one text
export const trNode = (c: React.ReactNode): React.ReactNode => {
  if (now.lang === "hy") return c;
  const L = React.Children.toArray(c);
  return L.every((x) => typeof x === "string" || typeof x === "number") ? tr(L.join("")) : L.map((x) => (typeof x === "string" ? tr(x) : x));
};

let patched = false;
// Set by the frame of every film before it draws. Words painted on a canvas (calendar pages, signs, book covers) all go through three functions of the browser, so they are translated there.
export const setLang = (d: Pick<StudioDef, "short" | "lang" | "picture">) => {
  now = { lang: d.lang ?? "hy", film: d.short, picture: d.picture };
  if (now.lang === "hy" || patched || typeof CanvasRenderingContext2D === "undefined") return;
  patched = true;
  const P = CanvasRenderingContext2D.prototype, { fillText, strokeText, measureText } = P;
  P.fillText = function (s, ...a) { return fillText.call(this, tr(String(s)), ...a); };
  P.strokeText = function (s, ...a) { return strokeText.call(this, tr(String(s)), ...a); };
  P.measureText = function (s) { return measureText.call(this, tr(String(s))); };
};

// The timeline of an English version, asked for its Armenian cue words.
export const withCues = (S: Timeline, d: Pick<StudioDef, "short" | "picture">): Timeline => {
  if (!d.picture) return S;
  const { cues } = d.picture;
  return { ...S, at: (key, prefix, nth) => {
    const name = `${key}|${prefix}${nth === undefined ? "" : `|${nth}`}`, to = cues[name];
    if (!to) throw new Error(`${d.short}: no English cue word for "${name}" (cues in src/data/${d.short}.picture.json)`);
    const [word, n] = to.split("|");
    return S.at(key, word, n === undefined ? undefined : Number(n));
  } };
};

export const inEnglish = (d: StudioDef, raw: unknown, picture: Picture): StudioDef => {
  if (picture.of !== d.short) throw new Error(`the picture file is for ${picture.of}, the scene is ${d.short}`);
  return { ...d, id: `${d.id}En`, short: `${d.short}_en`, raw, lang: "en", picture };
};

// Round everything an English film draws outside the canvas: an Armenian letter that slipped through stops the render, with the text it stands in.
export const Guard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (now.lang === "hy") return;
    const s = ref.current?.textContent ?? "", i = s.search(ARMENIAN);
    if (i >= 0) cancelRender(new Error(`${now.film}: Armenian in an English film: "${s.slice(Math.max(0, i - 20), i + 40)}". The scene writes it without a label: put tr() round it (src/lang.tsx)`));
  });
  return now.lang === "hy" ? <>{children}</> : <div ref={ref} style={{ display: "contents" }}>{children}</div>;
};
