// Check the map short's numbers (Africa = 14x Greenland, Greenland vs Algeria, Armenia's size, Mercator's area
// factors) against the Natural Earth outlines the video draws (world-atlas 110m and 50m, as installed in render/).
// Usage (from 03_shorts/): node map_projection/geo_check.mjs   (runs in about a second; prints a small table)
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const NM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "render", "node_modules");
const { geoArea, geoCentroid, geoBounds } = await import(pathToFileURL(path.join(NM, "d3-geo", "dist", "d3-geo.mjs")).href);
const { feature } = await import(pathToFileURL(path.join(NM, "topojson-client", "src", "index.js")).href);
const R = 6371.0088;
const AFRICA = ["012","024","072","108","120","132","140","148","174","178","180","204","226","231","232","262","266","270","288","324","384","404","426","430","434","450","454","466","478","480","504","508","516","562","566","624","646","678","686","690","694","706","710","716","728","729","732","748","768","788","800","818","834","854","894"];
for (const res of ["110m", "50m"]) {
  const topo = JSON.parse(fs.readFileSync(path.join(NM, "world-atlas", `countries-${res}.json`), "utf8"));
  const fc = feature(topo, topo.objects.countries);
  const byId = (id) => fc.features.find((f) => f.id === id);
  const km2 = (f) => geoArea(f) * R * R / 1e6;
  const gl = byId("304"), dz = byId("012"), am = byId("051");
  const af = fc.features.filter((f) => AFRICA.includes(f.id) || ["Somaliland"].includes(f.properties.name));
  const noId = fc.features.filter((f) => f.id === undefined).map((f) => f.properties.name);
  const afArea = af.reduce((s, f) => s + km2(f), 0);
  console.log(res, "features", fc.features.length, "no id:", noId.join(", "));
  console.log(" Greenland", km2(gl).toFixed(3), "M km2, centroid", geoCentroid(gl).map((x) => x.toFixed(1)), "bounds", JSON.stringify(geoBounds(gl).map((p) => p.map((x) => +x.toFixed(1)))));
  console.log(" Algeria", km2(dz).toFixed(3), "centroid", geoCentroid(dz).map((x) => x.toFixed(1)));
  console.log(" Armenia", am ? (km2(am) * 1e6).toFixed(0) + " km2, centroid " + geoCentroid(am).map((x) => x.toFixed(2)) : "missing");
  console.log(" Africa", af.length, "countries", afArea.toFixed(2), "M km2; ratio Africa/Greenland", (afArea / km2(gl)).toFixed(1));
}
const sec2 = (d) => 1 / Math.cos(d * Math.PI / 180) ** 2;
console.log("Mercator area factor 40.2:", sec2(40.2).toFixed(2), "72:", sec2(72).toFixed(2), "ratio", (sec2(72) / sec2(40.2)).toFixed(2), "60:", sec2(60).toFixed(2));
