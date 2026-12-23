// The same frames of every studio Short from one bundle, for kit_check.py: node kit_check.mjs <out dir> [<comma separated ids, default all>]
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";

const [out, ids = ""] = process.argv.slice(2), step = 8;
if (!out) throw new Error("give an output folder");
const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0);
const serveUrl = await bundle({ entryPoint: path.resolve("src/studio_index.tsx"), rspack: true });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
const comps = await getCompositions(serveUrl, { puppeteerInstance: browser, chromiumOptions });
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const c of comps.filter((x) => !ids || ids.split(",").includes(x.id))) {
  for (let t = 1.5; t < c.durationInFrames / c.fps; t += step) {
    await renderStill({ composition: c, serveUrl, output: path.join(out, `${c.id}_${t.toFixed(1).padStart(5, "0")}.png`), frame: Math.round(t * c.fps), scale: 0.4, imageFormat: "png", puppeteerInstance: browser, chromiumOptions, overwrite: true });
    n += 1;
  }
  console.log(`${c.id} done, ${n} frames, ${sec()} s`);
}
await browser.close({ silent: true });
