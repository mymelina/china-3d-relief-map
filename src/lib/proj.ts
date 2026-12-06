// Albers equal-area conic projection tuned for China (standard parallels 25°N / 47°N)
export const LON0 = 72;
export const LON1 = 136;
export const LAT0 = 2;
export const LAT1 = 54;
export const LON_SPAN = LON1 - LON0;
export const LAT_SPAN = LAT1 - LAT0;

const D = Math.PI / 180;
/** 1 world unit = 100 km */
const R = 63.71;
const L0 = 105 * D;
const n = (Math.sin(25 * D) + Math.sin(47 * D)) / 2;
const C = Math.cos(25 * D) ** 2 + 2 * n * Math.sin(25 * D);
const rho0 = Math.sqrt(C - 2 * n * Math.sin(34 * D)) / n;

/** returns world [X, Z]; north is -Z */
export function project(lon: number, lat: number): [number, number] {
  const rho = Math.sqrt(C - 2 * n * Math.sin(lat * D)) / n;
  const th = n * (lon * D - L0);
  return [R * rho * Math.sin(th), R * (rho * Math.cos(th) - rho0)];
}

export function unproject(X: number, Z: number): [number, number] {
  const yy = R * rho0 + Z;
  const rho = Math.hypot(X, yy) / R;
  const th = Math.atan2(X, yy);
  const lon = (L0 + th / n) / D;
  const s = (C - (rho * n) ** 2) / (2 * n);
  const lat = Math.asin(Math.max(-1, Math.min(1, s))) / D;
  return [lon, lat];
}

/** metres → world units (before exaggeration) */
export const M2U = 1e-5;
