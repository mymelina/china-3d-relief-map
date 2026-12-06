import { DataUtils } from "three";
import hmUrl from "../assets/height.png";
import geoRaw from "../data/geo.json";
import { LAT0, LAT1, LAT_SPAN, LON0, LON1, LON_SPAN, project } from "./proj";

export interface GeoProv { a: string; n: string; c: number[]; g?: number[]; p: number[][][][] }
export interface Geo {
  provs: GeoProv[];
  dash: number[][][];
  lakes: { n: string; p: number[][][][] }[];
  rivers: { k: number; p: number[][] }[];
}
export const GEO = geoRaw as unknown as Geo;

/** province-id raster resolution */
export const RW = 4096;
export const RH = 3328;

export interface ProvStat {
  mean: number;
  max: number;
  maxLon: number;
  maxLat: number;
  hist: number[]; // fractions for HIST_BINS
  cx: number; // world centre
  cz: number;
  radius: number;
}
export const HIST_BINS = ["<200", "200-500", "500-1k", "1-2k", "2-3k", "3-4k", "4-5k", ">5k"];
const HIST_EDGES = [200, 500, 1000, 2000, 3000, 4000, 5000];

export interface TerrainData {
  /** metres, south-first rows */
  heights: Float32Array;
  /** DEM grid size (decoded from the height asset) */
  hw: number;
  hh: number;
  /** 1 = ocean (connected to map border), 0 = land (incl. below-sea-level depressions) */
  sea: Uint8Array;
  /** province id raster, south-first rows (0 = none) */
  ids: Uint8Array;
  lakeCanvas: HTMLCanvasElement;
  stats: ProvStat[]; // index = id (0 unused)
}

async function decodeHeights(): Promise<{ heights: Float32Array; w: number; h: number }> {
  const blob = await (await fetch(hmUrl)).blob();
  const full = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const sw = full.width, sh = full.height;
  const out = new Float32Array(sw * sh);
  // decode in horizontal strips to keep peak memory bounded on the 160 Mpx grid
  const STRIP = 1024;
  const cv = document.createElement("canvas");
  cv.width = sw;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  for (let y0 = 0; y0 < sh; y0 += STRIP) {
    const hh = Math.min(STRIP, sh - y0);
    const strip = await createImageBitmap(full, 0, y0, sw, hh);
    cv.height = hh;
    ctx.drawImage(strip, 0, 0);
    const d = ctx.getImageData(0, 0, sw, hh).data;
    for (let j = 0; j < hh; j++) {
      const dst = (sh - 1 - (y0 + j)) * sw; // flip so row 0 = south
      for (let i = 0; i < sw; i++) {
        const k = (j * sw + i) * 4;
        out[dst + i] = (d[k] * 256 + d[k + 1]) / 2 - 8000;
      }
    }
    strip.close();
  }
  full.close();
  // quantize to half-float precision so CPU sampling matches the GPU height texture exactly
  for (let i = 0; i < out.length; i++) out[i] = DataUtils.fromHalfFloat(DataUtils.toHalfFloat(out[i] / 1000)) * 1000;
  return { heights: out, w: sw, h: sh };
}

/** Flood-fill the ocean from the map border. Inland depressions (e.g. Turpan -154 m) keep their real elevation. */
function seaMask(h: Float32Array, HW: number, HH: number): Uint8Array {
  const sea = new Uint8Array(HW * HH);
  const q = new Int32Array(HW * HH);
  let qh = 0, qt = 0;
  const push = (i: number) => {
    if (!sea[i] && h[i] <= 0.5) {
      sea[i] = 1;
      q[qt++] = i;
    }
  };
  for (let i = 0; i < HW; i++) {
    push(i);
    push((HH - 1) * HW + i);
  }
  for (let j = 0; j < HH; j++) {
    push(j * HW);
    push(j * HW + HW - 1);
  }
  while (qh < qt) {
    const i = q[qh++];
    const x = i % HW;
    const y = (i / HW) | 0;
    if (x > 0) push(i - 1);
    if (x < HW - 1) push(i + 1);
    if (y > 0) push(i - HW);
    if (y < HH - 1) push(i + HW);
  }
  return sea;
}

function rasterize(): Uint8Array {
  const ids = new Uint8Array(RW * RH);
  const sx = RW / LON_SPAN;
  const sy = RH / LAT_SPAN;
  GEO.provs.forEach((prov, pi) => {
    const id = pi + 1;
    for (const poly of prov.p) {
      let minY = 1e9, maxY = -1e9;
      const edges: number[] = [];
      for (const ring of poly) {
        for (let k = 0; k < ring.length - 1; k++) {
          const x0 = (ring[k][0] - LON0) * sx,
            y0 = (ring[k][1] - LAT0) * sy,
            x1 = (ring[k + 1][0] - LON0) * sx,
            y1 = (ring[k + 1][1] - LAT0) * sy;
          if (y0 === y1) continue;
          edges.push(x0, y0, x1, y1);
          minY = Math.min(minY, y0, y1);
          maxY = Math.max(maxY, y0, y1);
        }
      }
      if (!edges.length) continue;
      const r0 = Math.max(0, Math.floor(minY)),
        r1 = Math.min(RH - 1, Math.ceil(maxY));
      const rows: number[][] = Array.from({ length: r1 - r0 + 1 }, () => []);
      for (let e = 0; e < edges.length; e += 4) {
        const [x0, y0, x1, y1] = [edges[e], edges[e + 1], edges[e + 2], edges[e + 3]];
        const lo = Math.min(y0, y1), hi = Math.max(y0, y1);
        const a = Math.max(r0, Math.ceil(lo - 0.5)),
          b = Math.min(r1, Math.floor(hi - 0.5));
        for (let r = a; r <= b; r++) {
          const yc = r + 0.5;
          if (yc < lo || yc >= hi) continue;
          rows[r - r0].push(x0 + ((yc - y0) / (y1 - y0)) * (x1 - x0));
        }
      }
      for (let r = r0; r <= r1; r++) {
        const xs = rows[r - r0];
        if (xs.length < 2) continue;
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const a = Math.max(0, Math.ceil(xs[k] - 0.5)),
            b = Math.min(RW - 1, Math.floor(xs[k + 1] - 0.5));
          ids.fill(id, r * RW + a, r * RW + b + 1);
        }
      }
    }
  });
  return ids;
}

function lakeCanvas(): HTMLCanvasElement {
  const W = 2048, H = 1664;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  for (const lk of GEO.lakes) {
    for (const poly of lk.p) {
      ctx.beginPath();
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => {
          const x = ((lon - LON0) / LON_SPAN) * W;
          const y = ((LAT1 - lat) / LAT_SPAN) * H;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.closePath();
      }
      ctx.fill("evenodd");
    }
  }
  return cv;
}

function computeStats(h: Float32Array, ids: Uint8Array, HW: number, HH: number): ProvStat[] {
  const n = GEO.provs.length + 1;
  const sum = new Float64Array(n),
    wsum = new Float64Array(n),
    max = new Float32Array(n).fill(-1e9),
    maxI = new Int32Array(n),
    hist = Array.from({ length: n }, () => new Float64Array(8));
  for (let j = 0; j < HH; j++) {
    const lat = LAT0 + ((j + 0.5) / HH) * LAT_SPAN;
    const w = Math.cos((lat * Math.PI) / 180);
    const ry = Math.min(RH - 1, Math.floor(((j + 0.5) / HH) * RH));
    for (let i = 0; i < HW; i++) {
      const id = ids[ry * RW + Math.min(RW - 1, Math.floor(((i + 0.5) / HW) * RW))];
      if (!id) continue;
      const v = h[j * HW + i];
      sum[id] += v * w;
      wsum[id] += w;
      if (v > max[id]) {
        max[id] = v;
        maxI[id] = j * HW + i;
      }
      let b = 0;
      while (b < HIST_EDGES.length && v >= HIST_EDGES[b]) b++;
      hist[id][b] += w;
    }
  }
  const stats: ProvStat[] = [];
  for (let id = 0; id < n; id++) {
    if (id === 0) {
      stats.push({ mean: 0, max: 0, maxLon: 0, maxLat: 0, hist: [], cx: 0, cz: 0, radius: 1 });
      continue;
    }
    const mi = maxI[id];
    const maxLon = LON0 + (((mi % HW) + 0.5) / HW) * LON_SPAN;
    const maxLat = LAT0 + ((Math.floor(mi / HW) + 0.5) / HH) * LAT_SPAN;
    const tot = hist[id].reduce((a, b) => a + b, 0) || 1;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const prov = GEO.provs[id - 1];
    const consider = (ring: number[][]) => {
      for (const [lon, lat] of ring) {
        const [X, Z] = project(lon, lat);
        x0 = Math.min(x0, X);
        x1 = Math.max(x1, X);
        z0 = Math.min(z0, Z);
        z1 = Math.max(z1, Z);
      }
    };
    let any = false;
    for (const poly of prov.p) {
      let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
      for (const [lon, lat] of poly[0]) {
        a = Math.min(a, lon);
        b = Math.max(b, lon);
        c = Math.min(c, lat);
        d = Math.max(d, lat);
      }
      if ((b - a) * (d - c) > 0.35) {
        consider(poly[0]);
        any = true;
      }
    }
    if (!any) for (const poly of prov.p) consider(poly[0]);
    stats.push({
      mean: sum[id] / (wsum[id] || 1),
      max: max[id],
      maxLon,
      maxLat,
      hist: Array.from(hist[id]).map((v) => v / tot),
      cx: (x0 + x1) / 2,
      cz: (z0 + z1) / 2,
      radius: Math.max(0.6, Math.hypot(x1 - x0, z1 - z0) / 2),
    });
  }
  return stats;
}

export async function buildTerrainData(): Promise<TerrainData> {
  const { heights, w, h } = await decodeHeights();
  const sea = seaMask(heights, w, h);
  const ids = rasterize();
  const lc = lakeCanvas();
  const stats = computeStats(heights, ids, w, h);
  return { heights, hw: w, hh: h, sea, ids, lakeCanvas: lc, stats };
}

export function idAt(ids: Uint8Array, lon: number, lat: number): number {
  if (lon < LON0 || lon >= LON1 || lat < LAT0 || lat >= LAT1) return 0;
  const x = Math.floor(((lon - LON0) / LON_SPAN) * RW);
  const y = Math.floor(((lat - LAT0) / LAT_SPAN) * RH);
  return ids[y * RW + x];
}