// out/pub/<short>: the part of public/ that one Short needs (brand, sfx, font, its own folder), as hard links; prints the path.
// For --public-dir of `remotion render` and for stills3.mjs: a bundle copies this folder, 15 MB instead of 450.   node pub_one.mjs <short>
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const link = (a, b) => {
  if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) link(path.join(a, f), path.join(b, f)); return; }
  try { fs.linkSync(a, b); } catch (e) { if (e.code !== "EEXIST") throw e; }
};
export const pubOne = (short) => {
  const dir = path.resolve("out/pub", short), pic = `src/data/${short}.picture.json`;
  const of = fs.existsSync(pic) ? [JSON.parse(fs.readFileSync(pic, "utf8")).of].filter((f) => fs.existsSync(path.join("public", f))) : []; // the English version of a film shows the photographs of the Armenian one
  for (const f of ["brand", "sfx", "NotoSansArmenian-Variable.ttf", short, ...of]) link(path.join("public", f), path.join(dir, f));
  return dir;
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(pubOne(process.argv[2]));
