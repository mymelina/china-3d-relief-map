// Download AWS terrarium elevation tiles at z10 (real SRTM/GEBCO), stream-resample
// to an equirectangular grid over lon 72..136, lat 2..54, encode as RG height PNG.
// Streaming band resampler: never holds the full mosaic in memory.
// Usage: node scripts/fetch_dem_z10.mjs [gridWidth=14080]
import fs from "fs";
import path from "path";
import https from "https";
import zlib from "zlib";
import { fileURLToPath } from "url";
import { decodePng } from "./png.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const Z = 10, TS = 256, WORLD = TS * 2 ** Z;
const LON0 = 72, LON1 = 136, LAT0 = 2, LAT1 = 54;
const MARGIN = 0.15;
const GW = parseInt(process.argv[2] || "14080", 10);
const GH = Math.round((GW * (LAT1 - LAT0)) / (LON1 - LON0));

const lon2px = (lon) => ((lon + 180) / 360) * WORLD;
const lat2py = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * WORLD;

const x0 = Math.floor(lon2px(LON0 - MARGIN) / TS), x1 = Math.floor(lon2px(LON1 + MARGIN) / TS);
const y0 = Math.floor(lat2py(LAT1 + MARGIN) / TS), y1 = Math.floor(lat2py(LAT0 - MARGIN) / TS);
const NX = x1 - x0 + 1, NY = y1 - y0 + 1;
const MW = NX * TS, MH = NY * TS;
console.log(`tiles z${Z}: x ${x0}..${x1}, y ${y0}..${y1}  (${NX * NY} tiles), mosaic ${MW}x${MH}, grid ${GW}x${GH}`);

const tileDir = path.join(ROOT, "scripts", "tiles", String(Z));
fs.mkdirSync(tileDir, { recursive: true });
const tilePath = (x, y) => path.join(tileDir, String(x), `${y}.png`);

function fetchTile(x, y) {
  const fp = tilePath(x, y);
  if (fs.existsSync(fp) && fs.statSync(fp).size > 100) return Promise.resolve(fp);
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`;
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: 30000 }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode} ${url}`)); }
      const chunks = [];
      res.on("data", (d) => chunks.push(d));
      res.on("end", () => {
        const b = Buffer.concat(chunks);
        fs.mkdirSync(path.dirname(fp), { recursive: true });
        fs.writeFileSync(fp, b); resolve(fp);
      });
      res.on("error", reject);
    });
    req.on("timeout", () => { req.destroy(new Error("timeout " + url)); });
    req.on("error", reject);
  });
}

async function fetchAll() {
  const jobs = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) jobs.push([x, y]);
  let done = 0;
  const failed = [];
  const CONC = 32;
  let idx = 0;
  const t0 = Date.now();
  async function worker() {
    while (idx < jobs.length) {
      const [x, y] = jobs[idx++];
      let ok = false;
      for (let t = 0; t < 5 && !ok; t++) {
        try { await fetchTile(x, y); ok = true; } catch (e) { await new Promise((r) => setTimeout(r, 600 * (t + 1))); }
      }
      if (!ok) failed.push([x, y]);
      done++;
      if (done % 1000 === 0) {
        const el = (Date.now() - t0) / 1000;
        console.log(`downloaded ${done}/${jobs.length}  (${(done / el).toFixed(1)} tiles/s, eta ${((jobs.length - done) / (done / el) / 60).toFixed(1)} min)`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  if (failed.length) {
    console.log(`retrying ${failed.length} failed tiles...`);
    for (const [x, y] of failed) {
      let ok = false;
      for (let t = 0; t < 6 && !ok; t++) {
        try { await fetchTile(x, y); ok = true; } catch (e) { await new Promise((r) => setTimeout(r, 1000 * (t + 1))); }
      }
      if (!ok) { console.error("STILL FAILED", x, y); process.exit(1); }
    }
  }
  console.log(`all ${jobs.length} tiles cached`);
}

/* ---------- streaming band resampler ---------- */
function loadBand(ty) {
  const band = Buffer.alloc(MW * TS * 3);
  for (let tx = x0; tx <= x1; tx++) {
    const img = decodePng(fs.readFileSync(tilePath(tx, ty)));
    if (img.width !== TS || img.height !== TS) throw new Error("bad tile size");
    const ch = img.channels;
    for (let r = 0; r < TS; r++) {
      const dst = r * MW * 3 + (tx - x0) * TS * 3;
      if (ch === 3) img.data.copy(band, dst, r * TS * 3, (r + 1) * TS * 3);
      else for (let c = 0; c < TS; c++) {
        const s = (r * TS + c) * ch;
        band[dst + c * 3] = img.data[s]; band[dst + c * 3 + 1] = img.data[s + 1]; band[dst + c * 3 + 2] = img.data[s + 2];
      }
    }
  }
  return band;
}

await fetchAll();
console.log(`resampling to ${GW}x${GH} equirectangular grid (streaming)`);
const rgb = Buffer.alloc(GW * GH * 3);
let mn = 1e9, mx = -1e9;

// precompute mercator y for each output row
const pys = new Float64Array(GH);
for (let j = 0; j < GH; j++) {
  const lat = LAT1 - ((j + 0.5) / GH) * (LAT1 - LAT0);
  pys[j] = lat2py(lat);
}

let bandA = null, bandATy = -1, bandB = null, bandBTy = -1;
const getBand = (ty) => {
  if (ty === bandATy) return bandA;
  if (ty === bandBTy) return bandB;
  const b = loadBand(ty);
  // evict the older one
  if (bandATy < bandBTy) { bandA = b; bandATy = ty; } else { bandB = b; bandBTy = ty; }
  return b;
};
const hAtMosaic = (ix, iy) => {
  const ty = y0 + Math.floor(iy / TS);
  const band = getBand(ty);
  const k = ((iy - (ty - y0) * TS) * MW + ix) * 3;
  return band[k] * 256 + band[k + 1] + band[k + 2] / 256 - 32768;
};

const t0 = Date.now();
for (let j = 0; j < GH; j++) {
  const gy = pys[j] - y0 * TS - 0.5;
  const iy = Math.max(0, Math.min(MH - 2, Math.floor(gy)));
  const fy = Math.max(0, Math.min(1, gy - iy));
  const rowBase = j * GW * 3;
  for (let i = 0; i < GW; i++) {
    const lon = LON0 + ((i + 0.5) / GW) * (LON1 - LON0);
    const gx = lon2px(lon) - x0 * TS - 0.5;
    const ix = Math.max(0, Math.min(MW - 2, Math.floor(gx)));
    const fx = Math.max(0, Math.min(1, gx - ix));
    const h00 = hAtMosaic(ix, iy), h10 = hAtMosaic(ix + 1, iy);
    const h01 = hAtMosaic(ix, iy + 1), h11 = hAtMosaic(ix + 1, iy + 1);
    let h = (h00 * (1 - fx) + h10 * fx) * (1 - fy) + (h01 * (1 - fx) + h11 * fx) * fy;
    if (h < mn) mn = h; if (h > mx) mx = h;
    h = Math.max(-8000, Math.min(24700, h));
    const v = Math.round((h + 8000) * 2);
    const k = rowBase + i * 3;
    rgb[k] = v >> 8; rgb[k + 1] = v & 255; rgb[k + 2] = 0;
  }
  if (j % 1000 === 0) console.log(`row ${j}/${GH}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
console.log(`elevation range: ${mn.toFixed(1)} .. ${mx.toFixed(1)} m`);

/* ---------- native-zlib PNG encoder (adaptive filtering) ---------- */
function encodePngRgbNative(w, h, src) {
  const stride = w * 3;
  const filtered = Buffer.alloc(h * (stride + 1));
  const cand = [Buffer.alloc(stride), Buffer.alloc(stride), Buffer.alloc(stride), Buffer.alloc(stride), Buffer.alloc(stride)];
  for (let y = 0; y < h; y++) {
    const row = y * stride, prev = row - stride;
    let best = 0, bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      const dst = cand[f];
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const v = src[row + x];
        const a = x >= 3 ? src[row + x - 3] : 0;
        const b = y > 0 ? src[prev + x] : 0;
        const c = y > 0 && x >= 3 ? src[prev + x - 3] : 0;
        let r;
        if (f === 0) r = v;
        else if (f === 1) r = v - a;
        else if (f === 2) r = v - b;
        else if (f === 3) r = v - ((a + b) >> 1);
        else {
          const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
          r = v - (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
        }
        r &= 0xff;
        dst[x] = r;
        sum += r < 128 ? r : 256 - r;
      }
      if (sum < bestSum) { bestSum = sum; best = f; }
    }
    filtered[y * (stride + 1)] = best;
    cand[best].copy(filtered, y * (stride + 1) + 1);
    if (y % 2000 === 0) console.log(`filter row ${y}/${h}`);
  }
  console.log("deflating...");
  const comp = zlib.deflateSync(filtered, { level: 9 });
  console.log(`deflated: ${(comp.length / 1048576).toFixed(1)} MB`);
  const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (buf) => { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const b = Buffer.alloc(12 + data.length);
    b.writeUInt32BE(data.length, 0); b.write(type, 4, "ascii"); data.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
    return b;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", comp), chunk("IEND", Buffer.alloc(0)),
  ]);
}

const out = path.join(ROOT, "src", "assets", "height.png");
fs.writeFileSync(out, encodePngRgbNative(GW, GH, rgb));
console.log(`height.png written: ${(fs.statSync(out).size / 1048576).toFixed(2)} MB (${GW}x${GH})`);

// hypsometric preview for sanity check
const PW = 1400, PH = Math.round((PW * GH) / GW);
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
fs.writeFileSync(path.join(ROOT, "scripts", "preview_z10.png"), encodePngRgbNative(PW, PH, prev));
console.log("preview_z10.png written");