// Rebuild province outlines at prefecture-data precision:
// merge all city/district polygons per province, cancel shared interior edges,
// chain the remaining directed edges into boundary rings.
// Keeps rivers / lakes / nine-dash line / centres from the original geo.json.
import fs from "fs";
import path from "path";
import https from "https";
import { fileURLToPath } from "url";

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 30000 }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error("HTTP " + res.statusCode)); }
      const c = [];
      res.on("data", (d) => c.push(d));
      res.on("end", () => { try { resolve(JSON.parse(Buffer.concat(c).toString())); } catch (e) { reject(e); } });
      res.on("error", reject);
    }).on("error", reject);
  });
}
async function datavRings(adcode) {
  const cache = path.join(ROOT, "scripts", `datav_${adcode}.json`);
  let j;
  if (fs.existsSync(cache)) j = JSON.parse(fs.readFileSync(cache, "utf8"));
  else { j = await fetchJson(`https://geo.datav.aliyun.com/areas_v3/bound/${adcode}.json`); fs.writeFileSync(cache, JSON.stringify(j)); }
  return ringsOf(j);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origBackup = path.join(ROOT, "scripts/geo_orig.json");
if (!fs.existsSync(origBackup)) fs.copyFileSync(path.join(ROOT, "src/data/geo.json"), origBackup);
const geo = JSON.parse(fs.readFileSync(origBackup, "utf8"));
const pref = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/chinaPrefecturesGeo.json"), "utf8"));

const Q0 = 1e4; // 4 decimals ~ 11 m
const mkq = (Q) => (v) => Math.round(v * Q) / Q;

function ringsOf(fc) {
  const rings = [];
  for (const f of fc.features || []) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    for (const poly of polys) for (const ring of poly) if (ring.length >= 4) rings.push(ring);
  }
  return rings;
}

function outline(rings, Q) {
  const q = mkq(Q);
  // directed edge multiset with quantised endpoints
  const edges = new Map(); // key -> {x0,y0,x1,y1,n}
  const key = (x0, y0, x1, y1) => `${x0},${y0}|${x1},${y1}`;
  for (const ring of rings) {
    for (let k = 0; k < ring.length - 1; k++) {
      const x0 = q(ring[k][0]), y0 = q(ring[k][1]), x1 = q(ring[k + 1][0]), y1 = q(ring[k + 1][1]);
      if (x0 === x1 && y0 === y1) continue;
      const kk = key(x0, y0, x1, y1);
      const e = edges.get(kk);
      if (e) e.n++;
      else edges.set(kk, { x0, y0, x1, y1, n: 1 });
    }
  }
  // cancel opposite-direction pairs (interior shared edges)
  const remain = [];
  for (const e of edges.values()) {
    const rev = edges.get(key(e.x1, e.y1, e.x0, e.y0));
    const cancel = rev ? Math.min(e.n, rev.n) : 0;
    for (let i = 0; i < e.n - cancel; i++) remain.push(e);
  }
  // chain into rings
  const byStart = new Map();
  for (const e of remain) {
    const kk = `${e.x0},${e.y0}`;
    if (!byStart.has(kk)) byStart.set(kk, []);
    byStart.get(kk).push(e);
  }
  const out = [];
  let leftover = 0;
  for (const e of remain) {
    if (e.used) continue;
    const ring = [[e.x0, e.y0]];
    let cur = e;
    let guard = 0;
    while (cur && !cur.used && guard++ < 500000) {
      cur.used = true;
      ring.push([cur.x1, cur.y1]);
      if (cur.x1 === e.x0 && cur.y1 === e.y0) break; // closed
      const cands = byStart.get(`${cur.x1},${cur.y1}`);
      cur = cands ? cands.find((c) => !c.used) : undefined;
    }
    const closed = ring.length >= 4 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
    if (closed) out.push(ring);
    else leftover += ring.length;
  }
  return { rings: out, leftover, total: remain.length };
}

let totalPts = 0;
const report = [];
const ptCount = (polys) => polys.reduce((a, poly) => a + poly.reduce((b, r) => b + r.length, 0), 0);
for (const prov of geo.provs) {
  const fc = pref[prov.a];
  const origPts = ptCount(prov.p);
  if (!fc) { report.push(`${prov.a} ${prov.n}: NO prefecture data, kept original`); continue; }
  const allRings = ringsOf(fc);
  let best = null, usedQ = 0;
  for (const Q of [1e4, 5e3, 2e3, 1e3]) {
    const r = outline(allRings, Q);
    const leftoverRatio = r.total ? r.leftover / r.total : 1;
    if (!best || leftoverRatio < best.leftover / best.total) { best = r; usedQ = Q; }
    if (r.rings.length && leftoverRatio <= 0.005) break;
  }
  let { rings, leftover, total } = best;
  let ok = rings.length && leftover <= total * 0.02;
  let pts = rings.reduce((a, r) => a + r.length, 0);
  // fallback / comparison with DataV province boundary for weak cases
  if (!ok || pts < origPts) {
    try {
      const dr = (await datavRings(prov.a)).map((r) => r.map(([x, y]) => [mkq(1e4)(x), mkq(1e4)(y)]));
      const dpts = dr.reduce((a, r) => a + r.length, 0);
      if (dpts > pts && (dpts >= origPts || !ok)) { rings = dr; pts = dpts; ok = true; usedQ = -1; leftover = 0; total = dpts; }
      else if (pts < origPts) { report.push(`${prov.a} ${prov.n}: kept original (${origPts} pts > union ${pts}, datav ${dpts})`); continue; }
      else if (!ok) { report.push(`${prov.a} ${prov.n}: kept original (${origPts} pts, datav ${dpts})`); continue; }
    } catch (e) {
      if (!ok) { report.push(`${prov.a} ${prov.n}: FAILED + datav error, kept original`); continue; }
    }
  }
  if (!ok) { report.push(`${prov.a} ${prov.n}: FAILED (leftover ${leftover}/${total}), kept original`); continue; }
  // drop degenerate slivers but keep real islands
  const kept = rings.filter((r) => {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const [x, y] of r) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
    return (b - a) * (d - c) > 5e-6 || r.length > 12;
  });
  prov.p = kept.map((r) => [r]);
  totalPts += pts;
  report.push(`${prov.a} ${prov.n}: ${kept.length} rings, ${pts} pts (was ${origPts}), leftover ${leftover}/${total}, Q=${usedQ}`);
}
console.log(report.join("\n"));
console.log("total outline points:", totalPts);

const outPath = path.join(ROOT, "src/data/geo.json");
fs.writeFileSync(outPath, JSON.stringify(geo));
console.log("geo.json written:", (fs.statSync(outPath).size / 1048576).toFixed(2), "MB");