// The portrait for the films' walls as a still (src/three/parts/portrait.tsx), 1080 x 1350, about 60 s. From render/:
//   python ../manim/lock.py portrait -- node non_essential/portrait_still.mjs out/portrait/raw.png
//   python non_essential/paint.py out/portrait/raw.png public/brand/painting.jpg
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { pubOne } from "../pub_one.mjs";

const out = process.argv[2];
if (!out) throw new Error("give the output file");
const t0 = Date.now(), chromiumOptions = { gl: "angle" };
fs.mkdirSync(path.dirname(out), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/portrait_index.tsx"), rspack: true, publicDir: pubOne("waiting"), enableCaching: false });
process.on("exit", () => { if (path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); });
const composition = await selectComposition({ serveUrl, id: "Portrait", chromiumOptions });
const full = out.replace(/\.png$/, "_full.png");
await renderStill({ composition, serveUrl, output: full, imageFormat: "png", chromiumOptions, timeoutInMilliseconds: 120000, onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.slice(0, 300)); } });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", full, "-vf", "crop=1080:1350:0:65", "-frames:v", "1", out]);
console.log(`${out}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
