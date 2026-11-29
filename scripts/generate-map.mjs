// Generates public/world-dots.svg: a dot-matrix world map used as the page background.
// Run: node scripts/generate-map.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains, geoNaturalEarth1 } from "d3-geo";

const topo = JSON.parse(readFileSync("node_modules/world-atlas/land-110m.json", "utf8"));
const land = feature(topo, topo.objects.land);

const W = 1000, H = 520, STEP = 9;
const projection = geoNaturalEarth1().fitSize([W, H], { type: "Sphere" });
const dots = [];
for (let y = STEP / 2; y < H; y += STEP) {
  for (let x = STEP / 2 + ((Math.round(y / STEP) % 2) * STEP) / 2; x < W; x += STEP) {
    const ll = projection.invert([x, y]);
    if (ll && geoContains(land, ll)) dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`);
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><g fill="#000">${dots.join("")}</g></svg>`;
writeFileSync("public/world-dots.svg", svg);
console.log(`Wrote public/world-dots.svg with ${dots.length} dots`);
