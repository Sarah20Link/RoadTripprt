/**
 * Builds src/content/regions.data.ts from public-domain map data.
 *   node scripts/build-geo.mjs <ne_50m_admin_1_states_provinces_lakes.geojson>
 * Natural Earth (public domain) draws the plate-hunt map and the provinces;
 * the us-atlas package (US Census Bureau) gives finer outlines for the state quiz.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoConicConformal, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const ne = JSON.parse(fs.readFileSync(process.argv[2]));
const areas = ne.features.filter((f) => ['USA', 'CAN'].includes(f.properties.adm0_a3) && f.properties.postal !== 'DC');
const atlas = require('us-atlas/states-10m.json');
const census = feature(atlas, atlas.objects.states).features;

const round = (d, n = 1) => d.replace(/-?\d+\.\d+/g, (m) => String(+(+m).toFixed(n)));

// Douglas-Peucker on projected rings, so small screens don't draw thousands of invisible points.
const simplify = (pts, eps) => {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0;
    let at = 0;
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
    for (let i = a + 1; i < b; i++) {
      const same = x1 === x2 && y1 === y2;
      const d = same ? Math.hypot(pts[i][0] - x1, pts[i][1] - y1) : Math.abs((y2 - y1) * pts[i][0] - (x2 - x1) * pts[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > max) [max, at] = [d, i];
    }
    if (max > eps) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
};
const ringArea = (r) => Math.abs(r.reduce((s, [x, y], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0)) / 2;

function draw(geo, projection, { eps, minArea, digits }) {
  const polys = geo.type === 'Polygon' ? [geo.coordinates] : geo.coordinates;
  const rings = polys
    .map((poly) => poly[0].map((p) => projection(p)).filter(Boolean))
    .map((r) => ({ r, a: ringArea(r) }))
    .sort((a, b) => b.a - a.a);
  return rings
    .filter(({ a }, i) => i === 0 || a > minArea)
    .map(({ r }) => {
      // Split the closed ring at its farthest point, or both halves collapse.
      let far = 0;
      let best = 0;
      r.forEach((p, i) => {
        const d = Math.hypot(p[0] - r[0][0], p[1] - r[0][1]);
        if (d > best) [best, far] = [d, i];
      });
      const out = [...simplify(r.slice(0, far + 1), eps), ...simplify(r.slice(far), eps).slice(1, -1)];
      return `M${out.map(([x, y]) => `${+x.toFixed(digits)} ${+y.toFixed(digits)}`).join('L')}Z`;
    })
    .join('');
}

// Map: 400 wide, cropped at the top because the Arctic would squash every state people drive through.
const W = 400;
const H = 330;
const main = geoConicConformal().parallels([33, 52]).rotate([97, 0]).scale(1).translate([0, 0]);
const frame = { type: 'MultiPoint', coordinates: [[-139, 60], [-125, 48], [-124.500, 40], [-81, 24.8], [-52.600, 47.500], [-97, 60.500], [-97, 25.800]] };
main.fitExtent([[8, 6], [W - 8, H - 8]], frame);
const alaska = geoConicConformal().parallels([58, 68]).rotate([152, 0]).fitExtent([[6, 252], [86, 322]], areas.find((f) => f.properties.postal === 'AK').geometry);
const hawaiiGeo = areas.find((f) => f.properties.postal === 'HI').geometry;
const hawaii = geoConicConformal().parallels([19, 22]).rotate([157, 0]).fitExtent([[92, 296], [134, 322]], hawaiiGeo);

const rows = areas
  .map((f) => {
    const code = f.properties.postal;
    const ca = f.properties.adm0_a3 === 'CAN';
    const proj = code === 'AK' ? alaska : code === 'HI' ? hawaii : main;
    const d = draw(f.geometry, proj, { eps: 0.35, minArea: code === 'HI' ? 0.2 : 1.6, digits: 1 });
    const [cx, cy] = geoPath(proj).centroid(f.geometry);
    const own = ca ? f : census.find((c) => c.properties.name === f.properties.name);
    const polys = own.geometry.type === 'Polygon' ? [own.geometry.coordinates] : own.geometry.coordinates;
    const total = polys.reduce((s, p) => s + geoArea({ type: 'Polygon', coordinates: p }), 0);
    // Drop far-flung specks (the outer Aleutians cross the date line) before fitting the shape.
    const kept = polys.filter((p) => geoArea({ type: 'Polygon', coordinates: p }) > total * 0.0015 && !(code === 'AK' && geoCentroid({ type: 'Polygon', coordinates: p })[0] > 0));
    const geo = { type: 'MultiPolygon', coordinates: kept };
    const c = geoCentroid(geo);
    const shape = draw(geo, geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).fitExtent([[4, 4], [196, 196]], geo), { eps: 0.45, minArea: 1.2, digits: 1 });
    return { code, name: f.properties.name.replace('Québec', 'Quebec'), country: ca ? 'CA' : 'US', d: round(d), cx: +cx.toFixed(1), cy: +cy.toFixed(1), shape };
  })
  .sort((a, b) => (a.country === b.country ? a.name.localeCompare(b.name) : a.country === 'US' ? -1 : 1));

fs.writeFileSync(
  'src/content/regions.data.ts',
  `// Generated by scripts/build-geo.mjs. Do not edit by hand.\nexport type Region = { code: string; name: string; country: 'US' | 'CA'; d: string; cx: number; cy: number; shape: string };\nexport const MAP_W = ${W};\nexport const MAP_H = ${H};\nexport const regions: Region[] = ${JSON.stringify(rows).replace(/\},\{/g, '},\n{')};\n`,
);
console.log(rows.length, 'regions', fs.statSync('src/content/regions.data.ts').size, 'bytes');
fs.writeFileSync('/tmp/geo/preview.html', `<body style="margin:0;background:#9cd"><svg width=800 viewBox="0 0 ${W} ${H}">${rows.map((r) => `<path d="${r.d}" fill="${r.country === 'CA' ? '#fdd' : '#fff'}" stroke="#345" stroke-width=.6 />`).join('')}</svg><div style="display:flex;flex-wrap:wrap">${rows.map((r) => `<svg width=70 viewBox="0 0 200 200"><path d="${r.shape}"/></svg>`).join('')}</div>`);
