import { describe, expect, it } from "vitest";
import { LAT0, LAT1, LON0, LON1, M2U, project, unproject } from "./proj";
import { PROV, SPOTS } from "../data/meta";
import { CROSS_SECTION_PRESETS, GEO_DIVIDING_LINES, MOUNTAIN_RANGES, RIVER_SYSTEMS } from "../data/chinaGeographyMeta";

describe("Albers equal-area conic projection (China)", () => {
  const cities: [string, number, number][] = [
    ["Central Origin", 105, 34],
    ["Beijing", 116.4, 39.9],
    ["Lhasa", 91.13, 29.66],
    ["Urumqi", 87.62, 43.82],
    ["Shanghai", 121.47, 31.23],
    ["Sanya", 109.51, 18.25],
    ["Harbin", 126.64, 45.76],
  ];

  it("roundtrips project -> unproject within 1e-6 degrees across China", () => {
    for (const [, lon, lat] of cities) {
      const [x, z] = project(lon, lat);
      const [lon2, lat2] = unproject(x, z);
      expect(lon2).toBeCloseTo(lon, 6);
      expect(lat2).toBeCloseTo(lat, 6);
    }
  });

  it("maps central meridian (105°E, 34°N) to world origin [0, 0]", () => {
    const [x, z] = project(105, 34);
    expect(Math.abs(x)).toBeLessThan(1e-9);
    expect(Math.abs(z)).toBeLessThan(1e-9);
  });

  it("preserves cardinal orientation (north is -Z, east is +X)", () => {
    const [xCenter, zCenter] = project(105, 34);
    const [, zNorth] = project(105, 44);
    const [, zSouth] = project(105, 24);
    const [xEast] = project(115, 34);
    const [xWest] = project(95, 34);

    expect(zNorth).toBeLessThan(zCenter);
    expect(zSouth).toBeGreaterThan(zCenter);
    expect(xEast).toBeGreaterThan(xCenter);
    expect(xWest).toBeLessThan(xCenter);
  });

  it("defines valid China bounding constants and positive meter-to-unit scale", () => {
    expect(LON1).toBeGreaterThan(LON0);
    expect(LAT1).toBeGreaterThan(LAT0);
    expect(M2U).toBeGreaterThan(0);
  });
});

describe("Geographic dataset integrity", () => {
  it("contains all 34 provincial-level regions with valid coordinates and stats", () => {
    const entries = Object.entries(PROV);
    expect(entries.length).toBe(34);
    for (const [adcode, meta] of entries) {
      expect(adcode).toMatch(/^\d{6}$/);
      expect(meta.short.length).toBeGreaterThan(0);
      expect(meta.en.length).toBeGreaterThan(0);
      expect(meta.area).toBeGreaterThan(0);
      expect(meta.pop).toBeGreaterThan(0);
      expect(meta.capLon).toBeGreaterThanOrEqual(LON0);
      expect(meta.capLon).toBeLessThanOrEqual(LON1);
      expect(meta.capLat).toBeGreaterThanOrEqual(LAT0);
      expect(meta.capLat).toBeLessThanOrEqual(LAT1);
    }
  });

  it("validates landmark spots, mountain ranges, rivers, and presets", () => {
    expect(SPOTS.length).toBeGreaterThan(0);
    for (const s of SPOTS) {
      expect(s.lon).toBeGreaterThanOrEqual(LON0);
      expect(s.lon).toBeLessThanOrEqual(LON1);
      expect(s.lat).toBeGreaterThanOrEqual(LAT0);
      expect(s.lat).toBeLessThanOrEqual(LAT1);
    }
    expect(MOUNTAIN_RANGES.length).toBeGreaterThan(0);
    expect(RIVER_SYSTEMS.length).toBeGreaterThan(0);
    expect(GEO_DIVIDING_LINES.length).toBeGreaterThan(0);
    expect(CROSS_SECTION_PRESETS.length).toBeGreaterThan(0);
  });
});
