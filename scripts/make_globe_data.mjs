// Builds assets/globe-points.json: evenly spread dots on land (Natural Earth 110m, public domain, via world-atlas),
// each flagged 0 = other land, 1 = visited country, 2 = home country. Countries come from site.config.json ("travel").
// Run after changing the list of countries:  npm run globe
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoContains, geoBounds, geoCentroid } from 'd3-geo';

const root = resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const config = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')).travel;
const topo = require('world-atlas/countries-110m.json');
const countries = feature(topo, topo.objects.countries).features;

const names = new Set(countries.map((f) => f.properties.name));
for (const n of [config.home_country, ...config.visited]) if (!names.has(n)) throw new Error(`Unknown country in site.config.json: ${n}`);

const flagOf = (name) => (name === config.home_country ? 2 : config.visited.includes(name) ? 1 : 0);
const boxes = countries.map((f) => ({ f, b: geoBounds(f), flag: flagOf(f.properties.name) }));
const inBox = ([lon, lat], [[w, s], [e, n]]) => lat >= s - 1 && lat <= n + 1 && (w <= e ? lon >= w - 1 && lon <= e + 1 : lon >= w - 1 || lon <= e + 1);

// Fibonacci sphere: N points spread evenly over the globe
const N = 14000, golden = Math.PI * (3 - Math.sqrt(5)), out = [];
const represented = new Set();
for (let i = 0; i < N; i++) {
  const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), t = i * golden;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((Math.atan2(Math.sin(t) * r, Math.cos(t) * r) * 180) / Math.PI) + 540) % 360) - 180;
  const hit = boxes.find(({ f, b }) => inBox([lon, lat], b) && geoContains(f, [lon, lat]));
  if (!hit) continue;
  if (hit.flag === 1) represented.add(hit.f.properties.name);
  // "home" only around the home city (mainland), not overseas territories such as French Guiana
  const near = Math.abs(lat - config.home_city.lat) < 12 && Math.abs(lon - config.home_city.lon) < 15;
  out.push(Math.round(lat * 10), Math.round(lon * 10), hit.flag === 2 && !near ? 0 : hit.flag);
}
// Small visited countries such as Luxembourg can fall between all sample points.
for (const { f, flag } of boxes) {
  if (flag !== 1 || represented.has(f.properties.name)) continue;
  const [lon, lat] = geoCentroid(f).map((value) => Math.round(value * 10));
  if (!geoContains(f, [lon / 10, lat / 10])) throw new Error(`No interior marker for ${f.properties.name}`);
  out.push(lat, lon, flag);
}
const data = { source: 'Natural Earth 110m (public domain) via world-atlas 2.0.2', home: config.home_city, points: out };
writeFileSync(join(root, 'assets/globe-points.json'), JSON.stringify(data));
const count = (f) => out.filter((_, i) => i % 3 === 2 && out[i] === f).length;
console.log(`wrote assets/globe-points.json: ${out.length / 3} land dots (${count(1)} visited, ${count(2)} home)`);
