// Frames of a composition at given times, bundled once (for looking at a 3D Short while it is built), and a contact sheet.
// Usage (from 03_shorts/render/): node stills3.mjs [--entry src/index.ts] [--scale 0.5] [--out DIR] [--cols 6] <Composition> <seconds> [<seconds> ...]
//   or a range: from:to:step, e.g. 0:30:2.5. ~10 s to bundle, then about 1 s a frame on the laptop's GPU (--gl swangle on a VM).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i < 0 ? def : args.splice(i, 2)[1]; };
const entry = opt("entry", "src/index.ts"), scale = Number(opt("scale", "0.5")), gl = opt("gl", "angle"), cols = Number(opt("cols", "6")), outArg = opt("out", "");
const [id, ...ts] = args;
const out = outArg || path.join("out", "stills3", id ?? "x");
if (!id || ts.length === 0) throw new Error("give a composition and at least one time");
const times = ts.flatMap((a) => { if (!a.includes(":")) return [Number(a)]; const [x, y, s] = a.split(":").map(Number); return Array.from({ length: Math.floor((y - x) / s + 1e-6) + 1 }, (_, i) => x + i * s); });
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve(entry), rspack: true });
// the bundle in Temp holds a full copy of public/ (0.7 GB): gone when this script ends, also after an error (58 of them had filled the disk on 2026-12-23)
process.on("exit", () => { if (path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); });
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const chromiumOptions = { gl };
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, chromiumOptions });
fs.mkdirSync(out, { recursive: true });
const files = [];
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(t * composition.fps)));
  const f = path.join(out, `t${t.toFixed(2).padStart(6, "0")}.jpg`);
  await renderStill({ composition, serveUrl, output: f, frame, scale, imageFormat: "jpeg", jpegQuality: 90, puppeteerInstance: browser, chromiumOptions, overwrite: true, onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}] ${l.text.slice(0, 300)}`); } });
  files.push(f);
}
await browser.close({ silent: true });
const list = path.join(out, "sheet.txt");
fs.writeFileSync(list, files.map((f) => `file '${path.resolve(f).replaceAll("\\", "/")}'`).join("\n"));
const sheet = path.join(out, "sheet.jpg");
const c = Math.min(cols, files.length);
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `scale=${files.length > 6 ? 300 : 400}:-1,tile=${c}x${Math.ceil(files.length / c)}:padding=6`, "-frames:v", "1", "-q:v", "3", sheet]);
console.log(`${files.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s in all: ${sheet}`);
