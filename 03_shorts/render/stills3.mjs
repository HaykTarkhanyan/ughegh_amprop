// Frames of a composition at given times, bundled once (for looking at a 3D Short while it is built), and a contact sheet.
// Usage (from 03_shorts/render/): node stills3.mjs [--entry src/index.ts] [--scale 0.5] [--out DIR] [--cols 6] <Composition> <seconds> [<seconds> ...]
//   or 1,2.5,4 or a range: from:to:step, e.g. 0:30:2.5. ~10 s to bundle, then about 1 s a frame on the laptop's GPU (--gl swangle on a VM).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import { pubOne } from "./pub_one.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i < 0 ? def : args.splice(i, 2)[1]; };
const entry = opt("entry", "src/index.ts"), scale = Number(opt("scale", "0.5")), gl = opt("gl", "angle"), cols = Number(opt("cols", "6")), outArg = opt("out", ""), tabs = opt("tabs", gl === "angle" ? "1" : "3") /* one page on the laptop: about 16% of its processor (Aik, 2026-12-24: the PC must not stay at 100%) */, look = opt("look", ""), props = JSON.parse(opt("props", "{}"));
const [id, ...raw] = args, ts = raw.flatMap((a) => a.split(",")).filter(Boolean);
const out = outArg || path.join("out", "stills3", id ?? "x");
if (!id || ts.length === 0) throw new Error("give a composition and at least one time");
const times = ts.flatMap((a) => { if (!a.includes(":")) return [Number(a)]; const [x, y, s] = a.split(":").map(Number); return Array.from({ length: Math.floor((y - x) / s + 1e-6) + 1 }, (_, i) => x + i * s); });
if (!times.every(Number.isFinite)) throw new Error(`not a time: ${ts.join(" ")}`);
// the sheet of the last look is set aside first, so that after a crash nobody takes it for the new one (2026-12-24)
if (fs.existsSync(path.join(out, "sheet.jpg"))) fs.renameSync(path.join(out, "sheet.jpg"), path.join(out, "sheet_before.jpg"));
const t0 = Date.now();
const one = /one_(\w+)\.tsx$/.exec(entry)?.[1], publicDir = one ? pubOne(one) : undefined; // one Short alone needs 15 MB of public/, not all 450
const serveUrl = await bundle({ entryPoint: path.resolve(entry), rspack: true, publicDir, enableCaching: false }); // enableCaching false: the bundler's cache in node_modules/.cache had grown to 3.8 GB in five days (2026-12-25)
// the bundle in Temp holds a full copy of public/ (0.7 GB): gone when this script ends, also after an error (58 of them had filled the disk on 2026-12-23)
process.on("exit", () => { if (path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); });
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const chromiumOptions = { gl }, inputProps = { ...props, ...(look ? { look: Number(look) } : {}) }; // --look 1: without the finish of look.tsx
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, chromiumOptions });
fs.mkdirSync(out, { recursive: true });
const files = times.map((t) => path.join(out, `t${t.toFixed(2).padStart(6, "0")}.jpg`));
// The pages stay open and go from picture to picture like in a film. Until 2026-12-24 every picture was a renderStill of its own: a new page, all shaders and shapes built again
// (65 pictures: 946 s on the cloud box). A picture that hangs (the laptop slept) fails after two minutes instead of blocking the queue.
const frameOf = (t) => Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(t * composition.fps)));
const frames = [...new Set(times.map(frameOf))].sort((a, b) => a - b);
const t1 = Date.now();
let done = 0;
await renderFrames({
  composition, serveUrl, inputProps, frames, outputDir: null, imageFormat: "jpeg", jpegQuality: 90, scale, concurrency: Math.min(Number(tabs), frames.length), muted: true, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 120000,
  onStart: () => {},
  onFrameUpdate: () => { done++; if (done % 10 === 0) console.log(`${done} of ${frames.length} pictures, ${((Date.now() - t1) / 1000).toFixed(0)} s, about ${(((Date.now() - t1) / done) * (frames.length - done) / 1000).toFixed(0)} s left`); },
  onFrameBuffer: (buffer, frame) => { times.forEach((t, i) => { if (frameOf(t) === frame) fs.writeFileSync(files[i], buffer); }); },
  onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}] ${l.text.slice(0, 300)}`); },
});
await browser.close({ silent: true });
const list = path.join(out, "sheet.txt");
fs.writeFileSync(list, files.map((f) => `file '${path.resolve(f).replaceAll("\\", "/")}'`).join("\n"));
const sheet = path.join(out, "sheet.jpg");
const c = Math.min(cols, files.length);
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `scale=${files.length > 6 ? 300 : 400}:-1,tile=${c}x${Math.ceil(files.length / c)}:padding=6`, "-frames:v", "1", "-q:v", "3", sheet]);
console.log(`${files.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s in all: ${sheet}`);
