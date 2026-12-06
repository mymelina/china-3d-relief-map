// Download AWS terrarium elevation tiles (real SRTM/GEBCO data), stitch, resample
// to an equirectangular grid over lon 72..136, lat 2..54 and encode as RG height PNG.
// Usage: node scripts/fetch_dem.mjs [gridWidth=3360]
import fs from "fs";
import path from "path";
import https from "https";
import { fileURLToPath } from "url";
import { decodePng, encodePngRgb } from "./png.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const Z = 8, TS = 256, WORLD = TS * 2 ** Z;
const LON0 = 72, LON1 = 136, LAT0 = 2, LAT1 = 54;
const MARGIN = 0.15;
const GW = parseInt(process.argv[2] || "3360", 10);
const GH = Math.round((GW * (LAT1 - LAT0)) / (LON1 - LON0));

const lon2px = (lon) => ((lon + 180) / 360) * WORLD;
const lat2py = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * WORLD;

const x0 = Math.floor(lon2px(LON0 - MARGIN) / TS), x1 = Math.floor(lon2px(LON1 + MARGIN) / TS);
const y0 = Math.floor(lat2py(LAT1 + MARGIN) / TS), y1 = Math.floor(lat2py(LAT0 - MARGIN) / TS);
const MW = (x1 - x0 + 1) * TS, MH = (y1 - y0 + 1) * TS;
console.log(`tiles z${Z}: x ${x0}..${x1}, y ${y0}..${y1}  (${(x1 - x0 + 1) * (y1 - y0 + 1)} tiles), mosaic ${MW}x${MH}`);

const tileDir = path.join(ROOT, "scripts", "tiles", String(Z));
fs.mkdirSync(tileDir, { recursive: true });

function fetchTile(x, y) {
  const fp = path.join(tileDir, `${x}_${y}.png`);
  if (fs.existsSync(fp) && fs.statSync(fp).size > 100) return Promise.resolve(fp);
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`;
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: 30000 }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode} ${url}`)); }
      const chunks = [];
      res.on("data", (d) => chunks.push(d));
      res.on("end", () => { const b = Buffer.concat(chunks); fs.writeFileSync(fp, b); resolve(fp); });
      res.on("error", reject);
    });
    req.on("timeout", () => { req.destroy(new Error("timeout " + url)); });
    req.on("error", reject);
  });
}

async function fetchAll() {
  const jobs = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) jobs.push([x, y]);
  let done = 0, failed = [];
  const CONC = 24;
  let idx = 0;
  async function worker() {
    while (idx < jobs.length) {
      const [x, y] = jobs[idx++];
      let ok = false;
      for (let t = 0; t < 4 && !ok; t++) {
        try { await fetchTile(x, y); ok = true; } catch (e) { await new Promise((r) => setTimeout(r, 800 * (t + 1))); }
      }
      if (!ok) failed.push([x, y]);
      done++;
      if (done % 100 === 0) console.log(`downloaded ${done}/${jobs.length}`);
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  if (failed.length) { console.error("FAILED tiles:", failed.length, failed.slice(0, 10)); process.exit(1); }
  console.log(`all ${jobs.length} tiles cached`);
}

function buildMosaic() {
  const cache = path.join(ROOT, "scripts", `mosaic_z${Z}.bin`);
  if (fs.existsSync(cache) && fs.statSync(cache).size === MW * MH * 3) {
    console.log("loading cached mosaic");
    return fs.readFileSync(cache);
  }
  const mos = Buffer.alloc(MW * MH * 3);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const img = decodePng(fs.readFileSync(path.join(tileDir, `${tx}_${ty}.png`)));
      if (img.width !== TS || img.height !== TS) throw new Error("bad tile size");
      const ch = img.channels;
      for (let r = 0; r < TS; r++) {
        const dst = ((ty - y0) * TS + r) * MW * 3 + (tx - x0) * TS * 3;
        if (ch === 3) img.data.copy(mos, dst, r * TS * 3, (r + 1) * TS * 3);
        else for (let c = 0; c < TS; c++) {
          const s = (r * TS + c) * ch;
          mos[dst + c * 3] = img.data[s]; mos[dst + c * 3 + 1] = img.data[s + 1]; mos[dst + c * 3 + 2] = img.data[s + 2];
        }
      }
    }
    if ((ty - y0) % 8 === 0) console.log(`mosaic row ${ty - y0}/${y1 - y0 + 1}`);
  }
  fs.writeFileSync(cache, mos);
  return mos;
}

function sampleH(mos, px, py) {
  // bilinear in mosaic pixel space
  const gx = px - x0 * TS - 0.5, gy = py - y0 * TS - 0.5;
  const ix = Math.max(0, Math.min(MW - 2, Math.floor(gx)));
  const iy = Math.max(0, Math.min(MH - 2, Math.floor(gy)));
  const fx = Math.max(0, Math.min(1, gx - ix)), fy = Math.max(0, Math.min(1, gy - iy));
  const h = (i, j) => { const k = (j * MW + i) * 3; return mos[k] * 256 + mos[k + 1] + mos[k + 2] / 256 - 32768; };
  return (h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) + (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy;
}

await fetchAll();
const mos = buildMosaic();
console.log(`resampling to ${GW}x${GH} equirectangular grid`);
const rgb = Buffer.alloc(GW * GH * 3);
let mn = 1e9, mx = -1e9;
for (let j = 0; j < GH; j++) {
  const lat = LAT1 - ((j + 0.5) / GH) * (LAT1 - LAT0); // north-first rows
  const py = lat2py(lat);
  for (let i = 0; i < GW; i++) {
    const lon = LON0 + ((i + 0.5) / GW) * (LON1 - LON0);
    let h = sampleH(mos, lon2px(lon), py);
    if (h < mn) mn = h; if (h > mx) mx = h;
    h = Math.max(-8000, Math.min(24700, h));
    const v = Math.round((h + 8000) * 2);
    const k = (j * GW + i) * 3;
    rgb[k] = v >> 8; rgb[k + 1] = v & 255; rgb[k + 2] = 0;
  }
  if (j % 400 === 0) console.log(`row ${j}/${GH}`);
}
console.log(`elevation range: ${mn.toFixed(1)} .. ${mx.toFixed(1)} m`);
const out = path.join(ROOT, "src", "assets", "height.png");
fs.writeFileSync(out, encodePngRgb(GW, GH, rgb));
console.log(`height.png written: ${(fs.statSync(out).size / 1048576).toFixed(2)} MB (${GW}x${GH})`);

// small hypsometric preview for sanity check
const PW = 840, PH = Math.round((PW * GH) / GW);
const prev = Buffer.alloc(PW * PH * 3);
const ramp = (h) => {
  if (h < 0) { const t = Math.min(1, -h / 4000); return [10 + 20 * (1 - t), 40 + 80 * (1 - t), 90 + 90 * (1 - t)]; }
  const stops = [[0, 43, 102, 80], [300, 84, 140, 84], [900, 158, 170, 97], [1700, 203, 181, 117], [2900, 189, 138, 89], [4100, 148, 102, 80], [5300, 170, 148, 140], [6700, 247, 249, 255]];
  for (let s = 0; s < stops.length - 1; s++) {
    if (h <= stops[s + 1][0]) {
      const t = (h - stops[s][0]) / (stops[s + 1][0] - stops[s][0]);
      return [1, 2, 3].map((c) => Math.round(stops[s][c] + (stops[s + 1][c] - stops[s][c]) * t));
    }
  }
  return [255, 255, 255];
};
for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
  const sj = Math.floor((j / PH) * GH), si = Math.floor((i / PW) * GW);
  const k = (sj * GW + si) * 3;
  const h = (rgb[k] * 256 + rgb[k + 1]) / 2 - 8000;
  const c = ramp(h);
  const d = (j * PW + i) * 3;
  prev[d] = c[0]; prev[d + 1] = c[1]; prev[d + 2] = c[2];
}
fs.writeFileSync(path.join(ROOT, "scripts", "preview.png"), encodePngRgb(PW, PH, prev));
console.log("preview.png written");