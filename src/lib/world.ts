import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LAT0, LAT_SPAN, LON0, LON_SPAN, M2U, project, unproject } from "./proj";
import { buildTerrainData, GEO, idAt, RH, RW, type ProvStat, type TerrainData } from "./terrainData";
import { capFrag, peakFrag, pointVert, terrainFrag, terrainVert } from "./shaders";
import { ISLANDS, MAJOR_LAKES, MAJOR_RIVERS, PEAKS, PROV, RANGES, SEAS } from "../data/meta";
import { GEO_DIVIDING_LINES, type DroneTourPreset } from "../data/chinaGeographyMeta";
import prefRaw from "../data/chinaPrefecturesGeo.json";
import riverLabels from "../data/river_labels.json";
import lakeLabels from "../data/lake_labels.json";
import nightUrl from "../assets/night.jpg";

const PREF = prefRaw as unknown as Record<string, { features: { properties: { adcode: number; name: string; center?: [number, number]; centroid?: [number, number] }; geometry: { type: string; coordinates: number[][][] | number[][][][] } | null }[] }>;

export type StyleMode = "terrain" | "admin" | "contour" | "obsidian" | "satellite" | "qianli" | "cyber" | "night";
export interface Layers {
  prov: boolean;
  cap: boolean;
  mount: boolean;
  river: boolean;
  lake: boolean;
  sea: boolean;
  grat: boolean;
  city: boolean;
  div: boolean;
}
export interface CursorInfo {
  lon: number;
  lat: number;
  h: number;
  id: number;
  x: number;
  y: number;
}
export interface Callbacks {
  onProgress: (msg: string) => void;
  onReady: () => void;
  onCursor: (c: CursorInfo | null) => void;
  onSelect: (id: number) => void;
  onFps: (fps: number, pr: number) => void;
  onDroneWaypoint?: (idx: number | null) => void;
  onSlicePoint?: (lon: number, lat: number) => void;
}
export interface ProvDetail extends ProvStat {
  peakName: string;
  peakH: number;
  peakLon: number;
  peakLat: number;
  fromTable: boolean;
}
export interface ProfileSample {
  distanceKm: number;
  progress: number;
  lon: number;
  lat: number;
  elevationM: number;
  slope: number;
}
export interface CityItem {
  adcode: number;
  name: string;
  center: [number, number];
}

interface Lbl {
  el: HTMLElement;
  layer: keyof Layers;
  X: number;
  Z: number;
  hm: number;
  lift: number;
  pri: number;
  maxD: number;
  minD: number;
  w: number;
  h: number;
  ax: number;
  ay: number;
  anchor: string;
  prov: number;
  pinned: boolean;
  enabled: boolean;
  vis: boolean;
}

interface Flight {
  t0: number;
  dur: number;
  from: { T: THREE.Vector3; r: number; phi: number; theta: number };
  to: { T: THREE.Vector3; r: number; phi: number; theta: number };
  arc: number;
}

const GX_HIGH = 3072;
const GY_HIGH = 2496;
const GX_LOW = 1536;
const GY_LOW = 1248;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const TOUR_ORDER = [650000, 630000, 540000, 510000, 530000, 520000, 450000, 440000, 460000, 350000, 330000, 310000, 320000, 370000, 130000, 110000, 210000, 230000, 150000, 610000, 620000, 640000, 140000, 410000, 420000, 430000, 360000, 340000, 500000, 220000, 120000, 710000, 810000, 820000];

export class ChinaWorld {
  private container: HTMLElement;
  private cb: Callbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private labelRoot!: HTMLDivElement;
  private td!: TerrainData;
  private meshH!: Float32Array;
  private uniforms!: Record<string, THREE.IUniform>;
  private lineRoot = new THREE.Group();
  private lineMats: LineMaterial[] = [];
  private flowMats: LineMaterial[] = [];
  private borderMat!: LineMaterial;
  private borderObj!: LineSegments2;
  private dashObj!: LineSegments2;
  private riverGroup = new THREE.Group();
  private leaderObj!: THREE.LineSegments;
  private selGlow!: LineSegments2;
  private selCore!: LineSegments2;
  private divGroup = new THREE.Group();
  private divLabels = new Map<string, Lbl>();
  private activeDiv: string[] = [];
  private cityGroup = new THREE.Group();
  private cityLabels: Lbl[] = [];
  private cityHi!: LineSegments2;
  private crossGroup = new THREE.Group();
  private crossPath: [number, number][] | null = null;
  private crossMarkers: THREE.Mesh[] = [];
  private probe!: THREE.Mesh;
  private probeBeam!: THREE.Line;
  private sliceMode = false;
  private sliceMarkers: THREE.Mesh[] = [];
  private capPoints!: THREE.Points;
  private islPoints!: THREE.Points;
  private peakPoints!: THREE.Points;
  private labels: Lbl[] = [];
  private maxLbl!: Lbl;
  private raf = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private exag = 8;
  private lift = 0;
  private orbitSpeed = 2.0;
  private layers: Layers = { prov: true, cap: true, mount: true, river: true, lake: true, sea: true, grat: true, city: true, div: true };
  private sel = 0;
  private hover = 0;
  private selMix = 0;
  private autoRotate = true;
  private tour = false;
  private tourIdx = 0;
  private tourTimer = 0;
  private drone: { preset: DroneTourPreset; idx: number } | null = null;
  private droneTimer = 0;
  private flight: Flight | null = null;
  private shift = 0;
  private shiftTarget = 0;
  private lastShift = -999;
  private gx = GX_HIGH;
  private gy = GY_HIGH;
  private tier: "high" | "low" = "high";
  private upgraded = false;
  private slowSec = 0;
  private fastSec = 0;
  private terrainGroup: THREE.Group | null = null;
  private terrainMat: THREE.ShaderMaterial | null = null;
  private ptr = { x: 0, y: 0, inside: false, dirty: false, down: false, sx: 0, sy: 0, st: 0 };
  private lastCursorEmit = 0;
  private fpsFrames = 0;
  private fpsT = 0;
  private lowStreak = 0;
  private pr = 1;
  private prMax = 1;
  private lastW = 0;
  private lastH = 0;
  private provFrames: ProvStat[] = [];
  private peakProvCache = new Map<number, ProvDetail>();
  private v3 = new THREE.Vector3();
  private raycaster = new THREE.Raycaster();
  private ro?: ResizeObserver;
  private handlers: [string, EventListener, EventTarget][] = [];

  constructor(container: HTMLElement, cb: Callbacks) {
    this.container = container;
    this.cb = cb;
  }

  /* ------------------------------------------------------------------ */
  async init() {
    const tick = () => new Promise<void>((r) => setTimeout(r, 16));
    this.cb.onProgress("解码高精度高程数据 · 分离海陆");
    await tick();
    this.td = await buildTerrainData();
    if (this.disposed) return;
    this.provFrames = this.td.stats;
    this.cb.onProgress("构建地形网格");
    await tick();

    const el = this.container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.prMax = Math.min(window.devicePixelRatio || 1, 1.75);
    this.pr = this.prMax;
    this.renderer.setPixelRatio(this.pr);
    el.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;";

    this.labelRoot = document.createElement("div");
    this.labelRoot.className = "label-root";
    el.appendChild(this.labelRoot);

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    const c = this.controls;
    c.enableDamping = true;
    c.dampingFactor = 0.075;
    c.minDistance = 2.5;
    c.maxDistance = 135;
    c.minPolarAngle = 0.05;
    c.maxPolarAngle = 1.4;
    c.screenSpacePanning = false;
    c.zoomToCursor = true;
    c.zoomSpeed = 0.9;
    c.rotateSpeed = 0.7;
    c.addEventListener("start", () => {
      this.flight = null;
      this.stopTourTimer();
      this.stopDrone(true);
    });

    const gl = this.renderer.getContext();
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const rname = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    if (/intel.*(uhd|hd graphics)|swiftshader|llvmpipe|software/i.test(rname)) {
      this.tier = "low";
      this.upgraded = true; // weak iGPU: stay on the light mesh, no upgrade oscillation
      this.gx = GX_LOW;
      this.gy = GY_LOW;
    }
    this.buildTerrain();
    this.cb.onProgress("绘制边界 · 江河 · 标注");
    await tick();
    this.scene.add(this.lineRoot);
    this.lineRoot.scale.y = this.exag;
    this.lineRoot.add(this.divGroup, this.cityGroup, this.crossGroup);
    this.buildMaterials();
    this.rebuildLines();
    this.buildPoints();
    this.buildLabels();
    this.buildProbe();
    this.setSunHour(10.5);

    this.bindEvents();
    this.resize();
    const home = this.homeTarget();
    this.setCam(home, 150, 0.15, 0.8);
    this.flyTo(home, 76, 0.86, 0, 3.4, true);
    this.cb.onReady();
    this.clock.start();
    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      this.frame();
    };
    loop();
  }

  /* ---------------- terrain ----------------------------------------- */
  private hAt(lon: number, lat: number): number {
    const hs = this.td.heights;
    const HW = this.td.hw, HH = this.td.hh;
    const fx = ((lon - LON0) / LON_SPAN) * HW - 0.5;
    const fy = ((lat - LAT0) / LAT_SPAN) * HH - 0.5;
    const x0 = Math.max(0, Math.min(HW - 2, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(HH - 2, Math.floor(fy)));
    const tx = Math.max(0, Math.min(1, fx - x0));
    const ty = Math.max(0, Math.min(1, fy - y0));
    const a = hs[y0 * HW + x0],
      b = hs[y0 * HW + x0 + 1],
      cc = hs[(y0 + 1) * HW + x0],
      d = hs[(y0 + 1) * HW + x0 + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (cc * (1 - tx) + d * tx) * ty;
  }

  /** displaced surface height (m) as seen on the mesh */
  private surfM(lon: number, lat: number): number {
    const GX = this.gx, GY = this.gy;
    const fx = ((lon - LON0) / LON_SPAN) * GX;
    const fy = ((lat - LAT0) / LAT_SPAN) * GY;
    if (fx < 0 || fy < 0 || fx > GX || fy > GY) return 0;
    const x0 = Math.min(GX - 1, Math.floor(fx));
    const y0 = Math.min(GY - 1, Math.floor(fy));
    const tx = fx - x0,
      ty = fy - y0;
    const W = GX + 1;
    const m = this.meshH;
    const a = m[y0 * W + x0],
      b = m[y0 * W + x0 + 1],
      cc = m[(y0 + 1) * W + x0],
      d = m[(y0 + 1) * W + x0 + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (cc * (1 - tx) + d * tx) * ty;
  }

  private liftAt(lon: number, lat: number): number {
    return this.sel > 0 && idAt(this.td.ids, lon, lat) === this.sel ? this.lift : 0;
  }

  private buildTerrain() {
    const HW = this.td.hw, HH = this.td.hh;
    const half = new Uint16Array(HW * HH);
    for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(this.td.heights[i] / 1000);
    const hTex = new THREE.DataTexture(half, HW, HH, THREE.RedFormat, THREE.HalfFloatType);
    hTex.minFilter = hTex.magFilter = THREE.LinearFilter;
    hTex.generateMipmaps = false;
    hTex.unpackAlignment = 1;
    hTex.needsUpdate = true;

    const idTex = new THREE.DataTexture(this.td.ids, RW, RH, THREE.RedFormat, THREE.UnsignedByteType);
    idTex.minFilter = idTex.magFilter = THREE.NearestFilter;
    idTex.generateMipmaps = false;
    idTex.unpackAlignment = 1;
    idTex.needsUpdate = true;

    const seaTex = new THREE.DataTexture(this.td.sea, HW, HH, THREE.RedFormat, THREE.UnsignedByteType);
    seaTex.minFilter = seaTex.magFilter = THREE.LinearFilter;
    seaTex.generateMipmaps = false;
    seaTex.unpackAlignment = 1;
    seaTex.needsUpdate = true;

    const lakeTex = new THREE.CanvasTexture(this.td.lakeCanvas);
    lakeTex.minFilter = THREE.LinearMipmapLinearFilter;
    lakeTex.magFilter = THREE.LinearFilter;
    lakeTex.anisotropy = 4;

    const ngImg = new Image();
    const ngTex = new THREE.Texture(ngImg);
    ngTex.minFilter = THREE.LinearFilter;
    ngTex.magFilter = THREE.LinearFilter;
    ngTex.generateMipmaps = false;
    ngImg.onload = () => {
      ngTex.needsUpdate = true;
    };
    ngImg.src = nightUrl;

    const pal = new Uint8Array(64 * 4);
    const col = new THREE.Color();
    for (let i = 1; i <= GEO.provs.length; i++) {
      col.setHSL(((i * 0.381966) % 1), 0.5, 0.52);
      pal[i * 4] = Math.round(col.r * 255);
      pal[i * 4 + 1] = Math.round(col.g * 255);
      pal[i * 4 + 2] = Math.round(col.b * 255);
      pal[i * 4 + 3] = 255;
    }
    const palTex = new THREE.DataTexture(pal, 64, 1, THREE.RGBAFormat);
    palTex.minFilter = palTex.magFilter = THREE.NearestFilter;
    palTex.needsUpdate = true;

    this.uniforms = {
      uHeight: { value: hTex },
      uId: { value: idTex },
      uSea: { value: seaTex },
      uLake: { value: lakeTex },
      uNight: { value: ngTex },
      uPal: { value: palTex },
      uTexel: { value: new THREE.Vector2(1 / HW, 1 / HH) },
      uExag: { value: this.exag },
      uTime: { value: 0 },
      uSel: { value: 0 },
      uSelMix: { value: 0 },
      uHover: { value: 0 },
      uMode: { value: 0 },
      uLakes: { value: 1 },
      uGrat: { value: 1 },
      uLift: { value: 0 },
      uSun: { value: new THREE.Vector3(-0.62, 0.66, 0.42) },
      uSunI: { value: 1 },
      uCam: { value: new THREE.Vector3() },
    };
    this.terrainMat = new THREE.ShaderMaterial({
      vertexShader: terrainVert,
      fragmentShader: terrainFrag,
      uniforms: this.uniforms,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.buildMesh();
  }

  /** chunked grid with GPU vertex displacement; rebuildable for LOD tier swaps */
  private buildMesh() {
    const GX = this.gx,
      GY = this.gy;
    const W = GX + 1,
      Hn = GY + 1;
    // CPU-side displaced height grid (metres) mirroring GPU vertex displacement,
    // used by surface-hugging lines, labels, points and picking.
    this.meshH = new Float32Array(W * Hn);
    const HW0 = this.td.hw,
      HH0 = this.td.hh;
    for (let j = 0; j < Hn; j++) {
      const lat = LAT0 + (j / GY) * LAT_SPAN;
      const sy = Math.min(HH0 - 1, Math.max(0, Math.round(((lat - LAT0) / LAT_SPAN) * HH0 - 0.5)));
      for (let i = 0; i < W; i++) {
        const lon = LON0 + (i / GX) * LON_SPAN;
        const h = this.hAt(lon, lat);
        const sx = Math.min(HW0 - 1, Math.max(0, Math.round(((lon - LON0) / LON_SPAN) * HW0 - 0.5)));
        const isSea = this.td.sea[sy * HW0 + sx];
        this.meshH[j * W + i] = isSea && h < 0 ? h * 0.05 : h;
      }
    }
    const mat = this.terrainMat!;
    // per-chunk frustum culling with a bounding sphere covering max displacement.
    const CS = 96;
    const NCX = GX / CS,
      NCY = GY / CS;
    const cw = CS + 1;
    const idx = new Uint16Array(CS * CS * 6);
    {
      let p = 0;
      for (let j = 0; j < CS; j++)
        for (let i = 0; i < CS; i++) {
          const a = j * cw + i,
            b = a + 1,
            cc = a + cw,
            d = cc + 1;
          idx[p++] = a;
          idx[p++] = b;
          idx[p++] = cc;
          idx[p++] = b;
          idx[p++] = d;
          idx[p++] = cc;
        }
    }
    const sharedIdx = new THREE.BufferAttribute(idx, 1);
    const terrainGroup = new THREE.Group();
    for (let cy = 0; cy < NCY; cy++) {
      for (let cx = 0; cx < NCX; cx++) {
        const pos = new Float32Array(cw * cw * 3);
        const uvs = new Float32Array(cw * cw * 2);
        for (let jj = 0; jj < cw; jj++) {
          const j = cy * CS + jj;
          const lat = LAT0 + (j / GY) * LAT_SPAN;
          for (let ii = 0; ii < cw; ii++) {
            const i = cx * CS + ii;
            const k = jj * cw + ii;
            const lon = LON0 + (i / GX) * LON_SPAN;
            const [X, Z] = project(lon, lat);
            pos[k * 3] = X;
            pos[k * 3 + 2] = Z;
            uvs[k * 2] = i / GX;
            uvs[k * 2 + 1] = j / GY;
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        g.setIndex(sharedIdx);
        g.computeBoundingSphere();
        if (g.boundingSphere) g.boundingSphere.radius += 4.6;
        terrainGroup.add(new THREE.Mesh(g, mat));
      }
    }
    this.terrainGroup = terrainGroup;
    this.scene.add(terrainGroup);
  }

  private swapTier(gx: number, gy: number) {
    if (this.terrainGroup) {
      this.scene.remove(this.terrainGroup);
      this.terrainGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      this.terrainGroup = null;
    }
    this.gx = gx;
    this.gy = gy;
    this.buildMesh();
    this.refreshSurfaceRefs();
  }

  /** re-seat lines / points / labels on the rebuilt mesh surface */
  private refreshSurfaceRefs() {
    this.rebuildLines();
    for (const pts of [this.capPoints, this.islPoints, this.peakPoints]) {
      if (!pts) continue;
      const g = pts.geometry;
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      const aY = g.getAttribute("aY") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const [lon, lat] = unproject(pos.getX(i), pos.getZ(i));
        aY.setX(i, this.surfM(lon, lat));
      }
      aY.needsUpdate = true;
    }
    for (const l of this.labels) {
      const [lon, lat] = unproject(l.X, l.Z);
      l.hm = this.surfM(lon, lat);
    }
    this.rebuildCross();
  }

  /* ---------------- lines ------------------------------------------- */
  private ringSegs(ring: number[][], step: number, lift: number, out: number[]) {
    for (let k = 0; k < ring.length - 1; k++) {
      const [lo0, la0] = ring[k];
      const [lo1, la1] = ring[k + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / step));
      let pl = lo0,
        pa = la0;
      for (let s = 1; s <= n; s++) {
        const lo = lo0 + ((lo1 - lo0) * s) / n,
          la = la0 + ((la1 - la0) * s) / n;
        const [x0, z0] = project(pl, pa);
        const [x1, z1] = project(lo, la);
        out.push(
          x0, this.surfM(pl, pa) * M2U + lift + this.liftAt(pl, pa) / this.exag, z0,
          x1, this.surfM(lo, la) * M2U + lift + this.liftAt(lo, la) / this.exag, z1
        );
        pl = lo;
        pa = la;
      }
    }
  }

  private mkLine(pos: number[], mat: LineMaterial, dashed = false): LineSegments2 {
    const g = new LineSegmentsGeometry();
    g.setPositions(pos);
    const l = new LineSegments2(g, mat);
    if (dashed) l.computeLineDistances();
    l.frustumCulled = false;
    return l;
  }

  private newMat(color: number, width: number, opacity: number, extra: Partial<ConstructorParameters<typeof LineMaterial>[0]> = {}) {
    const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false, ...extra });
    this.lineMats.push(m);
    return m;
  }

  private buildMaterials() {
    this.borderMat = this.newMat(0xffffff, 1.3, 0.62);
  }

  private clearObj(o: THREE.Object3D | null | undefined) {
    if (!o) return;
    o.removeFromParent();
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = (m as unknown as { material?: THREE.Material }).material;
      if (mat && mat !== this.borderMat) {
        const i = this.lineMats.indexOf(mat as LineMaterial);
        if (i >= 0) this.lineMats.splice(i, 1);
        mat.dispose();
      }
    });
  }

  /** (re)build all static line geometry — called on init / lift / exaggeration changes */
  private rebuildLines() {
    this.clearObj(this.borderObj);
    this.clearObj(this.dashObj);
    this.clearObj(this.leaderObj);
    for (const c of [...this.riverGroup.children]) this.clearObj(c);
    // province borders
    const bpos: number[] = [];
    for (const p of GEO.provs) for (const poly of p.p) for (const ring of poly) this.ringSegs(ring, 0.09, 0.0035, bpos);
    this.borderObj = this.mkLine(bpos, this.borderMat);
    this.borderObj.renderOrder = 3;
    this.borderObj.visible = this.layers.prov;
    this.lineRoot.add(this.borderObj);

    // nine-dash line
    const dpos: number[] = [];
    for (const ring of GEO.dash) this.ringSegs(ring, 0.5, 0.002, dpos);
    this.dashObj = this.mkLine(dpos, this.newMat(0xff6b4a, 2.4, 0.95));
    this.dashObj.renderOrder = 3;
    this.dashObj.visible = this.layers.prov;
    this.lineRoot.add(this.dashObj);

    // rivers (3 classes)
    const classes: number[][] = [[], [], []];
    for (const r of GEO.rivers) {
      const out = classes[r.k];
      for (let i = 0; i < r.p.length - 1; i++) this.ringSegs([r.p[i], r.p[i + 1]], 0.07, 0.0045, out);
    }
    const defs = [
      { w: 1.0, o: 0.6, c: 0x5cc8ff },
      { w: 1.7, o: 0.85, c: 0x4ab8ff },
      { w: 2.8, o: 0.95, c: 0x2fa6ff },
    ];
    this.flowMats = [];
    classes.forEach((pos, k) => {
      if (!pos.length) return;
      const o = this.mkLine(pos, this.newMat(defs[k].c, defs[k].w, defs[k].o));
      o.renderOrder = 4;
      this.riverGroup.add(o);
      if (k > 0) {
        const fm = this.newMat(0xe6fbff, defs[k].w * 0.6, 0.95, { dashed: true, dashSize: 0.22, gapSize: 0.85 });
        this.flowMats.push(fm);
        const f = this.mkLine(pos, fm, true);
        f.renderOrder = 5;
        this.riverGroup.add(f);
      }
    });
    this.riverGroup.visible = this.layers.river;
    this.lineRoot.add(this.riverGroup);

    // selection outline
    const gm = this.newMat(0xffd27a, 7, 0.24, { blending: THREE.AdditiveBlending });
    const cm = this.newMat(0xfff1c2, 2.6, 1);
    this.clearObj(this.selGlow);
    this.clearObj(this.selCore);
    this.selGlow = this.mkLine([0, 0, 0, 0, 0, 0], gm);
    this.selCore = this.mkLine([0, 0, 0, 0, 0, 0], cm);
    this.selGlow.renderOrder = 6;
    this.selCore.renderOrder = 7;
    this.selGlow.visible = this.selCore.visible = false;
    this.lineRoot.add(this.selGlow, this.selCore);
    if (this.sel) this.setSelOutline(this.sel);

    // leader lines for callout labels
    const lp: number[] = [];
    GEO.provs.forEach((p) => {
      const m = PROV[p.a];
      if (!m?.callout) return;
      const [x0, z0] = project(m.capLon, m.capLat);
      const [x1, z1] = project(m.callout[0], m.callout[1]);
      lp.push(x0, this.surfM(m.capLon, m.capLat) * M2U + 0.004 + this.liftAt(m.capLon, m.capLat) / this.exag, z0, x1, 0.004, z1);
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lp), 3));
    this.leaderObj = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
    this.leaderObj.frustumCulled = false;
    this.leaderObj.visible = this.layers.prov;
    this.lineRoot.add(this.leaderObj);

    this.rebuildDivLines();
    this.rebuildCityLines();
    this.rebuildCross();
    for (const m of this.lineMats) m.resolution.set(this.lastW || 800, this.lastH || 600);
  }

  private setSelOutline(id: number) {
    if (!id) {
      this.selGlow.visible = this.selCore.visible = false;
      return;
    }
    const pos: number[] = [];
    for (const poly of GEO.provs[id - 1].p) for (const ring of poly) this.ringSegs(ring, 0.07, 0.006, pos);
    this.selGlow.geometry.dispose();
    this.selCore.geometry.dispose();
    const g1 = new LineSegmentsGeometry();
    g1.setPositions(pos);
    const g2 = new LineSegmentsGeometry();
    g2.setPositions(pos);
    this.selGlow.geometry = g1;
    this.selCore.geometry = g2;
    this.selGlow.visible = this.selCore.visible = true;
  }

  /* ---------------- dividing lines ---------------------------------- */
  setActiveDividingLines(ids: string[]) {
    this.activeDiv = ids;
    this.rebuildDivLines();
    for (const [id, l] of this.divLabels) l.enabled = ids.includes(id);
  }

  private rebuildDivLines() {
    for (const c of [...this.divGroup.children]) this.clearObj(c);
    for (const id of this.activeDiv) {
      const dl = GEO_DIVIDING_LINES.find((d) => d.id === id);
      if (!dl) continue;
      const pos: number[] = [];
      this.ringSegs(dl.points, 0.05, 0.005, pos);
      const col = new THREE.Color(dl.color).getHex();
      const glow = this.mkLine(pos, this.newMat(col, 4.5, 0.09, { blending: THREE.AdditiveBlending }));
      const core = this.mkLine(pos, this.newMat(col, 1.7, 0.78, { dashed: true, dashSize: 0.5, gapSize: 0.22 }));
      glow.renderOrder = 5;
      core.renderOrder = 6;
      this.divGroup.add(glow, core);
    }
  }

  /* ---------------- prefecture cities ------------------------------- */
  private rebuildCityLines() {
    for (const c of [...this.cityGroup.children]) this.clearObj(c);
    for (const l of this.cityLabels) {
      l.el.remove();
      const i = this.labels.indexOf(l);
      if (i >= 0) this.labels.splice(i, 1);
    }
    this.cityLabels = [];
    if (!this.sel) return;
    const ad = GEO.provs[this.sel - 1].a;
    const fc = PREF[ad];
    if (!fc) return;
    const pos: number[] = [];
    for (const f of fc.features) {
      const g = f.geometry;
      if (!g) continue;
      const polys = g.type === "Polygon" ? [g.coordinates as number[][][]] : g.type === "MultiPolygon" ? (g.coordinates as number[][][][]) : [];
      for (const poly of polys) for (const ring of poly) this.ringSegs(ring, 0.05, 0.004, pos);
      const ctr = (f.properties.centroid || f.properties.center) as [number, number] | undefined;
      if (ctr) {
        const l = this.addLabel({
          html: `<span>${f.properties.name}</span>`,
          cls: "lbl-city",
          layer: "city",
          lon: ctr[0],
          lat: ctr[1],
          pri: 26,
          maxD: 30,
          prov: this.sel,
          lift: 0.02,
        });
        this.cityLabels.push(l);
      }
    }
    if (pos.length) {
      const o = this.mkLine(pos, this.newMat(0x8fd8ff, 0.9, 0.5));
      o.renderOrder = 4;
      this.cityGroup.add(o);
    }
    const hi = this.mkLine([0, 0, 0, 0, 0, 0], this.newMat(0xffe9a8, 2.4, 1));
    hi.renderOrder = 7;
    hi.visible = false;
    this.cityHi = hi;
    this.cityGroup.add(hi);
    this.cityGroup.visible = this.layers.city;
  }

  highlightCity(adcode: number | null, fly = true) {
    if (!this.cityHi) return;
    if (!adcode || !this.sel) {
      this.cityHi.visible = false;
      return;
    }
    const fc = PREF[GEO.provs[this.sel - 1].a];
    const f = fc?.features.find((x) => x.properties.adcode === adcode);
    if (!f || !f.geometry) return;
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates as number[][][]] : (f.geometry.coordinates as number[][][][]);
    const pos: number[] = [];
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const poly of polys) for (const ring of poly) {
      this.ringSegs(ring, 0.04, 0.007, pos);
      for (const [lon, lat] of ring) {
        const [X, Z] = project(lon, lat);
        x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z);
      }
    }
    this.cityHi.geometry.dispose();
    const g = new LineSegmentsGeometry();
    g.setPositions(pos);
    this.cityHi.geometry = g;
    this.cityHi.visible = true;
    if (fly) {
      const ctr = (f.properties.centroid || f.properties.center) as [number, number];
      const [X, Z] = project(ctr[0], ctr[1]);
      const T = new THREE.Vector3(X, Math.max(0, this.surfM(ctr[0], ctr[1])) * M2U * this.exag * 0.6 + this.lift * 0.5, Z);
      const r = Math.min(30, Math.max(3.2, Math.hypot(x1 - x0, z1 - z0) * 1.9 + 1.5));
      this.flyTo(T, r, 0.85, null, 1.8);
    }
  }

  /* ---------------- cross-section ----------------------------------- */
  setSliceMode(b: boolean) {
    this.sliceMode = b;
    if (!b) this.setSliceMarkers([]);
  }

  setSliceMarkers(pts: [number, number][]) {
    for (const m of this.sliceMarkers) this.clearObj(m);
    this.sliceMarkers = pts.map(([lon, lat]) => {
      const [X, Z] = project(lon, lat);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      m.position.set(X, this.surfM(lon, lat) * M2U * this.exag + this.liftAt(lon, lat) + 0.05, Z);
      m.renderOrder = 9;
      this.scene.add(m);
      return m;
    });
  }

  setCrossPath(pts: [number, number][] | null) {
    this.crossPath = pts && pts.length >= 2 ? pts : null;
    this.rebuildCross();
  }

  private rebuildCross() {
    for (const c of [...this.crossGroup.children]) this.clearObj(c);
    for (const m of this.crossMarkers) this.clearObj(m);
    this.crossMarkers = [];
    if (!this.crossPath) {
      if (this.probe) this.probe.visible = false;
      if (this.probeBeam) this.probeBeam.visible = false;
      return;
    }
    const samples = this.sampleProfile(this.crossPath, 240);
    const pos: number[] = [];
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i], b = samples[i + 1];
      const [x0, z0] = project(a.lon, a.lat);
      const [x1, z1] = project(b.lon, b.lat);
      pos.push(x0, this.surfM(a.lon, a.lat) * M2U + 0.01 + this.liftAt(a.lon, a.lat) / this.exag, z0, x1, this.surfM(b.lon, b.lat) * M2U + 0.01 + this.liftAt(b.lon, b.lat) / this.exag, z1);
    }
    const glow = this.mkLine(pos, this.newMat(0x22d3ee, 9, 0.2, { blending: THREE.AdditiveBlending }));
    const core = this.mkLine(pos, this.newMat(0xaef4ff, 2.4, 1));
    glow.renderOrder = 6;
    core.renderOrder = 7;
    this.crossGroup.add(glow, core);
    for (const pt of [this.crossPath[0], this.crossPath[this.crossPath.length - 1]]) {
      const [X, Z] = project(pt[0], pt[1]);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      m.position.set(X, this.surfM(pt[0], pt[1]) * M2U * this.exag + this.liftAt(pt[0], pt[1]) + 0.06, Z);
      m.renderOrder = 9;
      this.scene.add(m);
      this.crossMarkers.push(m);
    }
  }

  private buildProbe() {
    this.probe = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    this.probe.visible = false;
    this.probe.renderOrder = 10;
    this.scene.add(this.probe);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    this.probeBeam = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 }));
    this.probeBeam.visible = false;
    this.probeBeam.frustumCulled = false;
    this.scene.add(this.probeBeam);
  }

  setCrossProbe(s: ProfileSample | null) {
    if (!s) {
      this.probe.visible = false;
      this.probeBeam.visible = false;
      return;
    }
    const [X, Z] = project(s.lon, s.lat);
    const y = this.surfM(s.lon, s.lat) * M2U * this.exag + this.liftAt(s.lon, s.lat);
    this.probe.position.set(X, y + 0.07, Z);
    this.probe.visible = true;
    const arr = (this.probeBeam.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    arr[0] = X; arr[1] = y; arr[2] = Z;
    arr[3] = X; arr[4] = y + 0.85; arr[5] = Z;
    this.probeBeam.geometry.getAttribute("position").needsUpdate = true;
    this.probeBeam.visible = true;
  }

  /** sample real DEM along a polyline */
  sampleProfile(waypoints: [number, number][], numSamples = 180): ProfileSample[] {
    if (waypoints.length < 2) return [];
    const segKm: number[] = [];
    let total = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const [lon1, lat1] = waypoints[i];
      const [lon2, lat2] = waypoints[i + 1];
      const km = Math.hypot((lon2 - lon1) * 111.32 * Math.cos(((lat1 + lat2) * 0.5 * Math.PI) / 180), (lat2 - lat1) * 111.32);
      segKm.push(km);
      total += km;
    }
    const out: ProfileSample[] = [];
    for (let s = 0; s < numSamples; s++) {
      const progress = s / (numSamples - 1);
      const target = progress * total;
      let acc = 0, si = 0;
      for (let i = 0; i < segKm.length; i++) {
        if (acc + segKm[i] >= target || i === segKm.length - 1) { si = i; break; }
        acc += segKm[i];
      }
      const t = Math.max(0, Math.min(1, (target - acc) / Math.max(0.001, segKm[si])));
      const lon = waypoints[si][0] + (waypoints[si + 1][0] - waypoints[si][0]) * t;
      const lat = waypoints[si][1] + (waypoints[si + 1][1] - waypoints[si][1]) * t;
      const elevationM = Math.round(this.hAt(lon, lat));
      const dx = this.hAt(lon + 0.02, lat) - this.hAt(lon - 0.02, lat);
      const dy = this.hAt(lon, lat + 0.02) - this.hAt(lon, lat - 0.02);
      const slope = Math.round((Math.atan(Math.hypot(dx, dy) / (0.04 * 111320)) * 180) / Math.PI * 10) / 10;
      out.push({ distanceKm: Math.round(target), progress, lon: +lon.toFixed(2), lat: +lat.toFixed(2), elevationM, slope });
    }
    return out;
  }

  /* ---------------- points ------------------------------------------ */
  private mkPoints(items: { lon: number; lat: number; size: number; selId: number }[], frag: string, sizeMul: number) {
    const n = items.length;
    const pos = new Float32Array(n * 3),
      aY = new Float32Array(n),
      aSize = new Float32Array(n),
      aPhase = new Float32Array(n),
      aSel = new Float32Array(n);
    items.forEach((it, i) => {
      const [X, Z] = project(it.lon, it.lat);
      pos[i * 3] = X;
      pos[i * 3 + 2] = Z;
      aY[i] = this.surfM(it.lon, it.lat);
      aSize[i] = it.size;
      aPhase[i] = Math.random() * 6.28;
      aSel[i] = it.selId;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aY", new THREE.BufferAttribute(aY, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
    g.setAttribute("aSelId", new THREE.BufferAttribute(aSel, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: pointVert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uExag: this.uniforms.uExag,
        uTime: this.uniforms.uTime,
        uSel: this.uniforms.uSel,
        uLift: this.uniforms.uLift,
        uPR: { value: this.pr },
        uSizeMul: { value: sizeMul },
      },
    });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    pts.renderOrder = 8;
    this.scene.add(pts);
    return pts;
  }

  private buildPoints() {
    this.capPoints = this.mkPoints(
      GEO.provs.map((p, i) => ({ lon: PROV[p.a].capLon, lat: PROV[p.a].capLat, size: 1, selId: i + 1 })),
      capFrag,
      1
    );
    this.islPoints = this.mkPoints(ISLANDS.map((s) => ({ lon: s.lon, lat: s.lat, size: 0.6, selId: -1 })), capFrag, 1);
    this.peakPoints = this.mkPoints(PEAKS.map((p) => ({ lon: p.lon, lat: p.lat, size: p.major ? 1.25 : 1, selId: idAt(this.td.ids, p.lon, p.lat) || -1 })), peakFrag, 1);
  }

  /* ---------------- labels ------------------------------------------ */
  private addLabel(o: {
    html: string;
    cls: string;
    layer: keyof Layers;
    lon: number;
    lat: number;
    pri: number;
    maxD?: number;
    minD?: number;
    lift?: number;
    anchor?: string;
    ax?: number;
    ay?: number;
    prov?: number;
    style?: string;
    hm?: number;
  }): Lbl {
    const el = document.createElement("div");
    el.className = "lbl " + o.cls;
    el.innerHTML = o.html;
    if (o.style) el.style.cssText = o.style;
    this.labelRoot.appendChild(el);
    const [X, Z] = project(o.lon, o.lat);
    const l: Lbl = {
      el,
      layer: o.layer,
      X,
      Z,
      hm: o.hm ?? this.surfM(o.lon, o.lat),
      lift: o.lift ?? 0.02,
      pri: o.pri,
      maxD: o.maxD ?? 1e9,
      minD: o.minD ?? 0,
      w: 60,
      h: 20,
      ax: o.ax ?? -0.5,
      ay: o.ay ?? -0.5,
      anchor: o.anchor ?? "translate(-50%,-50%)",
      prov: o.prov ?? 0,
      pinned: false,
      enabled: true,
      vis: false,
    };
    this.labels.push(l);
    return l;
  }

  private buildLabels() {
    GEO.provs.forEach((p, i) => {
      const m = PROV[p.a];
      const id = i + 1;
      const ctr = (p.g && p.g.length ? p.g : p.c) as number[];
      const [lon, lat] = m.callout ?? m.label ?? [ctr[0], ctr[1]];
      const sub = m.type === "直辖市" ? "直辖市" : m.type === "特别行政区" ? "特别行政区" : `★ ${m.cap}`;
      this.addLabel({
        html: `<span class="n">${m.short}</span><span class="c">${sub}</span>`,
        cls: "lbl-prov" + (m.callout ? " callout" : ""),
        layer: "prov",
        lon,
        lat,
        pri: 100 + Math.min(40, Math.log(m.area + 1) * 8),
        prov: id,
        lift: 0.03,
      });
      this.addLabel({
        html: `<span>${m.cap}</span>`,
        cls: "lbl-cap",
        layer: "cap",
        lon: m.capLon,
        lat: m.capLat,
        pri: 70,
        maxD: 40,
        anchor: "translate(8px,-50%)",
        ax: 0,
        prov: id,
        lift: 0.03,
      });
    });
    RANGES.forEach((r) =>
      this.addLabel({
        html: `<span class="tri">▲</span>${r.n}`,
        cls: "lbl-range" + (r.major ? " major" : ""),
        layer: "mount",
        lon: r.lon,
        lat: r.lat,
        pri: r.major ? 80 : 50,
        maxD: r.major ? 118 : 52,
        lift: 0.08,
        prov: idAt(this.td.ids, r.lon, r.lat),
      })
    );
    PEAKS.forEach((p) =>
      this.addLabel({
        html: `<b>${p.n}</b><i>${p.h.toLocaleString()} m</i>`,
        cls: "lbl-peak",
        layer: "mount",
        lon: p.lon,
        lat: p.lat,
        pri: p.major ? 78 : 45,
        maxD: p.major ? 85 : 34,
        anchor: "translate(-50%,-135%)",
        ay: -1.35,
        lift: 0.02,
        prov: idAt(this.td.ids, p.lon, p.lat),
      })
    );
    (riverLabels as [string, number, number][]).forEach(([n, lon, lat]) => {
      const major = MAJOR_RIVERS.has(n);
      this.addLabel({ html: n, cls: "lbl-river", layer: "river", lon, lat, pri: major ? 65 : 38, maxD: major ? 108 : 46, lift: 0.04, prov: idAt(this.td.ids, lon, lat) });
    });
    (lakeLabels as [string, number, number][]).forEach(([n, lon, lat]) => {
      const major = MAJOR_LAKES.has(n);
      this.addLabel({ html: n, cls: "lbl-lake", layer: "lake", lon, lat, pri: major ? 60 : 36, maxD: major ? 95 : 40, lift: 0.05, prov: idAt(this.td.ids, lon, lat) });
    });
    SEAS.forEach((s) =>
      this.addLabel({
        html: s.n,
        cls: "lbl-sea",
        layer: "sea",
        lon: s.lon,
        lat: s.lat,
        pri: 90,
        maxD: s.size < 0.9 ? 55 : 1e9,
        lift: 0.01,
        style: `font-size:${(12 + s.size * 7).toFixed(1)}px;`,
      })
    );
    ISLANDS.forEach((s) =>
      this.addLabel({ html: s.n, cls: "lbl-isl", layer: "sea", lon: s.lon, lat: s.lat, pri: 55, maxD: 85, anchor: "translate(8px,-50%)", ax: 0, lift: 0.03 })
    );
    GEO_DIVIDING_LINES.forEach((dl) => {
      const mid = dl.points[Math.floor(dl.points.length / 2)];
      const l = this.addLabel({
        html: dl.name,
        cls: "lbl-div",
        layer: "div",
        lon: mid[0],
        lat: mid[1],
        pri: 88,
        maxD: 1e9,
        lift: 0.06,
        style: `color:${dl.color};`,
      });
      l.enabled = false;
      this.divLabels.set(dl.id, l);
    });
    this.maxLbl = this.addLabel({
      html: "",
      cls: "lbl-max",
      layer: "prov",
      lon: 100,
      lat: 30,
      pri: 500,
      anchor: "translate(-50%,-150%)",
      ay: -1.5,
      lift: 0.03,
    });
    this.maxLbl.enabled = false;
    this.maxLbl.pinned = true;
    this.labels.sort((a, b) => b.pri - a.pri);
    const measure = () => {
      for (const l of this.labels) {
        l.w = l.el.offsetWidth + 4;
        l.h = l.el.offsetHeight + 2;
      }
    };
    requestAnimationFrame(measure);
    document.fonts?.ready.then(measure);
  }

  private updateLabels() {
    const cam = this.camera;
    const W = this.lastW,
      H = this.lastH;
    const dist = cam.position.distanceTo(this.controls.target);
    this.labelRoot.classList.toggle("zoomed", dist < 44);
    const placed: number[] = [];
    const v = this.v3;
    for (let pass = 0; pass < 2; pass++) {
      for (const l of this.labels) {
        if ((pass === 0) !== l.pinned) continue;
        let show = l.enabled && this.layers[l.layer];
        let sx = 0,
          sy = 0;
        if (show) {
          const liftY = l.prov && l.prov === this.sel ? this.lift : 0;
          v.set(l.X, l.hm * M2U * this.exag + liftY + l.lift * (0.5 + 0.5 * this.exag / 8), l.Z);
          const d = cam.position.distanceTo(v);
          const boost = this.sel && l.prov === this.sel ? 2.2 : 1;
          if (d > l.maxD * boost || d < l.minD) show = false;
          else {
            v.project(cam);
            if (v.z > 1 || Math.abs(v.x) > 1.08 || Math.abs(v.y) > 1.08) show = false;
            sx = (v.x * 0.5 + 0.5) * W;
            sy = (-v.y * 0.5 + 0.5) * H;
          }
        }
        if (show && !l.pinned) {
          const x0 = sx + l.ax * l.w,
            y0 = sy + l.ay * l.h;
          for (let i = 0; i < placed.length; i += 4) {
            if (x0 < placed[i + 2] && x0 + l.w > placed[i] && y0 < placed[i + 3] && y0 + l.h > placed[i + 1]) {
              show = false;
              break;
            }
          }
          if (show) placed.push(x0, y0, x0 + l.w, y0 + l.h);
        } else if (show) {
          const x0 = sx + l.ax * l.w,
            y0 = sy + l.ay * l.h;
          placed.push(x0, y0, x0 + l.w, y0 + l.h);
        }
        if (show !== l.vis) {
          l.vis = show;
          l.el.classList.toggle("show", show);
        }
        if (show) l.el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) ${l.anchor}`;
      }
    }
  }

  /* ---------------- events ------------------------------------------ */
  private on(target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) {
    target.addEventListener(type, fn, opts);
    this.handlers.push([type, fn, target]);
  }

  private bindEvents() {
    const cv = this.renderer.domElement;
    this.on(cv, "pointermove", ((e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      this.ptr.x = e.clientX - r.left;
      this.ptr.y = e.clientY - r.top;
      this.ptr.inside = true;
      this.ptr.dirty = true;
    }) as EventListener);
    this.on(cv, "pointerleave", (() => {
      this.ptr.inside = false;
      this.ptr.dirty = true;
    }) as EventListener);
    this.on(cv, "pointerdown", ((e: PointerEvent) => {
      this.ptr.down = true;
      this.ptr.sx = e.clientX;
      this.ptr.sy = e.clientY;
      this.ptr.st = performance.now();
    }) as EventListener);
    this.on(cv, "pointerup", ((e: PointerEvent) => {
      this.ptr.down = false;
      const moved = Math.hypot(e.clientX - this.ptr.sx, e.clientY - this.ptr.sy);
      if (moved < 6 && performance.now() - this.ptr.st < 500 && e.button === 0) {
        const r = cv.getBoundingClientRect();
        const hit = this.pick(e.clientX - r.left, e.clientY - r.top);
        if (this.sliceMode) {
          if (hit) this.cb.onSlicePoint?.(hit.lon, hit.lat);
          return;
        }
        this.stopTourTimer();
        this.tour = false;
        if (hit && hit.id > 0) {
          if (hit.id !== this.sel) this.select(hit.id);
        } else if (this.sel) this.select(0);
        this.cb.onSelect(this.sel);
      }
    }) as EventListener);
    this.on(window, "resize", (() => this.resize()) as EventListener);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.container);
  }

  private resize() {
    const w = this.container.clientWidth || 800,
      h = this.container.clientHeight || 600;
    if (w === this.lastW && h === this.lastH) return;
    this.lastW = w;
    this.lastH = h;
    this.renderer.setPixelRatio(this.pr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    for (const m of this.lineMats) m.resolution.set(w, h);
    this.lastShift = -999;
  }

  private applyShift() {
    if (Math.abs(this.shift - this.lastShift) < 0.2) return;
    this.lastShift = this.shift;
    const w = this.lastW,
      h = this.lastH;
    if (Math.abs(this.shift) < 0.2) this.camera.clearViewOffset();
    else this.camera.setViewOffset(w, h, this.shift, 0, w, h);
  }

  /* ---------------- picking ----------------------------------------- */
  private pick(px: number, py: number): { lon: number; lat: number; h: number; id: number } | null {
    const ndc = new THREE.Vector2((px / this.lastW) * 2 - 1, -(py / this.lastH) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const { origin: o, direction: d } = this.raycaster.ray;
    if (d.y >= -1e-4) return null;
    const ex = this.exag;
    const top = 0.092 * ex + this.lift + 0.01;
    let t0 = (o.y - top) / -d.y;
    if (t0 < 0) t0 = 0;
    const t1 = (o.y + 0.004) / -d.y;
    const steps = 260;
    const dt = (t1 - t0) / steps;
    const sy = (t: number): [number, number, number] => {
      const x = o.x + d.x * t,
        z = o.z + d.z * t,
        y = o.y + d.y * t;
      const [lon, lat] = unproject(x, z);
      return [y - (this.surfM(lon, lat) * M2U * ex + this.liftAt(lon, lat)), lon, lat];
    };
    let prev = t0;
    for (let s = 0; s <= steps; s++) {
      const t = t0 + s * dt;
      const [dy] = sy(t);
      if (dy <= 0) {
        let a = prev,
          b = t;
        for (let k = 0; k < 12; k++) {
          const m = (a + b) / 2;
          if (sy(m)[0] > 0) a = m;
          else b = m;
        }
        const [, lon, lat] = sy((a + b) / 2);
        if (lon < LON0 || lon > LON0 + LON_SPAN || lat < LAT0 || lat > LAT0 + LAT_SPAN) return null;
        return { lon, lat, h: this.hAt(lon, lat), id: idAt(this.td.ids, lon, lat) };
      }
      prev = t;
    }
    return null;
  }

  /* ---------------- camera ------------------------------------------ */
  private homeTarget() {
    const [x, z] = project(104.5, 34.8);
    return new THREE.Vector3(x, 0, z);
  }

  private cur() {
    const off = this.camera.position.clone().sub(this.controls.target);
    const r = off.length();
    return { T: this.controls.target.clone(), r, phi: Math.acos(Math.max(-1, Math.min(1, off.y / r))), theta: Math.atan2(off.x, off.z) };
  }

  private setCam(T: THREE.Vector3, r: number, phi: number, theta: number) {
    this.camera.position.set(T.x + r * Math.sin(phi) * Math.sin(theta), T.y + r * Math.cos(phi), T.z + r * Math.sin(phi) * Math.cos(theta));
    this.controls.target.copy(T);
    this.camera.lookAt(T);
  }

  private flyTo(T: THREE.Vector3, r: number, phi: number, theta: number | null, dur: number, force = false) {
    const from = this.cur();
    let th = theta ?? from.theta;
    if (theta !== null || force) {
      let dth = ((th - from.theta + Math.PI) % (2 * Math.PI)) - Math.PI;
      if (dth < -Math.PI) dth += 2 * Math.PI;
      th = from.theta + dth;
    }
    const dist = from.T.distanceTo(T);
    this.flight = {
      t0: this.clock.elapsedTime,
      dur,
      from,
      to: { T, r, phi, theta: th },
      arc: Math.min(34, dist * 0.45 + Math.abs(from.r - r) * 0.12),
    };
    this.controls.autoRotate = false;
  }

  private stepFlight() {
    const f = this.flight;
    if (!f) return;
    const t = Math.min(1, (this.clock.elapsedTime - f.t0) / f.dur);
    const e = ease(t);
    const T = f.from.T.clone().lerp(f.to.T, e);
    const r = f.from.r + (f.to.r - f.from.r) * e + Math.sin(Math.PI * t) * f.arc;
    const phi = f.from.phi + (f.to.phi - f.from.phi) * e;
    const th = f.from.theta + (f.to.theta - f.from.theta) * e;
    this.setCam(T, r, phi, th);
    if (t >= 1) {
      this.flight = null;
      this.controls.autoRotate = this.autoRotate && this.sel > 0 && !this.drone;
      if (this.tour && this.sel) this.armTour();
      if (this.drone) this.armDrone();
    }
  }

  private armTour() {
    this.stopTourTimer();
    this.tourTimer = window.setTimeout(() => {
      if (!this.tour || this.disposed) return;
      this.tourIdx = (this.tourIdx + 1) % TOUR_ORDER.length;
      this.select(this.idByAdcode(TOUR_ORDER[this.tourIdx]));
      this.cb.onSelect(this.sel);
    }, 7000);
  }
  private stopTourTimer() {
    if (this.tourTimer) clearTimeout(this.tourTimer);
    this.tourTimer = 0;
  }
  private idByAdcode(a: number) {
    return GEO.provs.findIndex((p) => p.a === String(a)) + 1;
  }

  /* ---------------- drone tours ------------------------------------- */
  startDroneTour(preset: DroneTourPreset) {
    this.stopDrone(false);
    this.setTour(false);
    if (this.sel) this.select(0);
    this.drone = { preset, idx: -1 };
    this.controls.autoRotate = false;
    this.advanceDrone();
  }

  private advanceDrone() {
    if (!this.drone) return;
    const { preset } = this.drone;
    this.drone.idx++;
    if (this.drone.idx >= preset.waypoints.length) {
      this.stopDrone(true);
      return;
    }
    const wp = preset.waypoints[this.drone.idx];
    const [lon, lat] = wp.coord;
    const [x, z] = project(lon, lat);
    const T = new THREE.Vector3(x, Math.max(0, this.surfM(lon, lat)) * M2U * this.exag * 0.6, z);
    this.flyTo(T, wp.altitude * 10, 0.8, null, 3.0);
    this.cb.onDroneWaypoint?.(this.drone.idx);
  }

  private armDrone() {
    this.stopDroneTimer();
    if (!this.drone) return;
    const per = (this.drone.preset.durationSec / this.drone.preset.waypoints.length) * 1000;
    this.droneTimer = window.setTimeout(() => this.advanceDrone(), Math.max(2500, per - 3000));
  }
  private stopDroneTimer() {
    if (this.droneTimer) clearTimeout(this.droneTimer);
    this.droneTimer = 0;
  }
  stopDrone(notify = true) {
    if (!this.drone) return;
    this.drone = null;
    this.stopDroneTimer();
    if (notify) this.cb.onDroneWaypoint?.(null);
  }

  /* ---------------- public API -------------------------------------- */
  select(id: number) {
    this.sel = id;
    this.uniforms.uSel.value = id;
    this.setSelOutline(id);
    this.labels.forEach((l) => {
      if (l.prov) {
        const on = l.prov === id && l.el.classList.contains("lbl-prov");
        l.el.classList.toggle("on", on);
        l.pinned = on;
      }
    });
    this.labelRoot.classList.toggle("has-sel", id > 0);
    this.rebuildCityLines();
    if (id) {
      const st = this.provFrames[id];
      const d = this.detail(id);
      this.maxLbl.enabled = true;
      this.maxLbl.prov = id;
      const [X, Z] = project(d.peakLon, d.peakLat);
      this.maxLbl.X = X;
      this.maxLbl.Z = Z;
      this.maxLbl.hm = this.surfM(d.peakLon, d.peakLat);
      this.maxLbl.el.innerHTML = `<b>▲ ${d.peakName}</b><i>${Math.round(d.peakH).toLocaleString()} m</i>`;
      this.maxLbl.w = this.maxLbl.el.offsetWidth + 4;
      this.maxLbl.h = this.maxLbl.el.offsetHeight + 2;
      const T = new THREE.Vector3(st.cx, Math.max(0, st.mean) * M2U * this.exag * 0.7 + this.lift * 0.5, st.cz);
      const r = Math.min(72, Math.max(6.5, st.radius * 3.15 + 3));
      this.flyTo(T, r, 0.88, null, 2.1 + Math.min(1.3, this.cur().T.distanceTo(T) / 30));
      this.shiftTarget = this.lastW > 900 ? this.lastW * 0.05 : 0;
      this.tourIdx = Math.max(0, TOUR_ORDER.indexOf(Number(GEO.provs[id - 1].a)));
    } else {
      this.maxLbl.enabled = false;
      this.maxLbl.prov = 0;
      this.stopTourTimer();
      this.shiftTarget = 0;
      this.flyTo(this.homeTarget(), 76, 0.86, null, 2.4);
      this.controls.autoRotate = false;
    }
    this.cb.onSelect(id);
  }

  flyToSpot(lon: number, lat: number, dist: number) {
    if (this.sel) this.select(0);
    const [x, z] = project(lon, lat);
    const T = new THREE.Vector3(x, Math.max(0, this.surfM(lon, lat)) * M2U * this.exag * 0.6, z);
    this.flyTo(T, dist, 0.8, null, 2.4);
    this.shiftTarget = 0;
  }

  focusCapital() {
    if (!this.sel) return;
    const m = PROV[GEO.provs[this.sel - 1].a];
    const [x, z] = project(m.capLon, m.capLat);
    const T = new THREE.Vector3(x, Math.max(0, this.surfM(m.capLon, m.capLat)) * M2U * this.exag * 0.6 + this.lift * 0.6, z);
    this.flyTo(T, 6, 0.75, null, 1.8);
  }

  home() {
    this.tour = false;
    this.stopDrone(true);
    this.select(0);
  }

  detail(id: number): ProvDetail {
    const cached = this.peakProvCache.get(id);
    if (cached) return cached;
    const st = this.provFrames[id];
    let best: ProvDetail = { ...st, peakName: "DEM 最高点", peakH: st.max, peakLon: st.maxLon, peakLat: st.maxLat, fromTable: false };
    let bh = -1;
    for (const p of PEAKS) {
      if (idAt(this.td.ids, p.lon, p.lat) === id && p.h > bh) {
        bh = p.h;
        best = { ...st, peakName: p.n, peakH: p.h, peakLon: p.lon, peakLat: p.lat, fromTable: true };
      }
    }
    this.peakProvCache.set(id, best);
    return best;
  }

  setLayer(k: keyof Layers, v: boolean) {
    this.layers[k] = v;
    if (k === "prov") {
      this.borderObj.visible = this.dashObj.visible = this.leaderObj.visible = v;
    }
    if (k === "river") this.riverGroup.visible = v;
    if (k === "lake") this.uniforms.uLakes.value = v ? 1 : 0;
    if (k === "mount") this.peakPoints.visible = v;
    if (k === "cap") this.capPoints.visible = v;
    if (k === "sea") this.islPoints.visible = v;
    if (k === "grat") this.uniforms.uGrat.value = v ? 1 : 0;
    if (k === "city") this.cityGroup.visible = v;
  }

  setStyle(m: StyleMode) {
    const modes: Record<StyleMode, number> = { terrain: 0, admin: 1, contour: 2, obsidian: 3, satellite: 4, qianli: 5, cyber: 6, night: 7 };
    this.uniforms.uMode.value = modes[m];
    this.borderMat.color.set(m === "contour" || m === "cyber" ? 0x7fe9ff : m === "night" ? 0x4a7aa8 : 0xffffff);
    this.borderMat.opacity = m === "terrain" ? 0.62 : m === "night" ? 0.28 : 0.85;
    this.labelRoot.dataset.style = m;
    this.riverGroup.traverse((o) => {
      const mm = (o as unknown as { material?: LineMaterial }).material;
      if (mm && mm.transparent) {
        if (mm.userData.bo === undefined) mm.userData.bo = mm.opacity;
        mm.opacity = m === "night" ? (mm.userData.bo as number) * 0.3 : (mm.userData.bo as number);
      }
    });
  }

  setExag(v: number) {
    const needRebuild = this.lift > 0;
    this.exag = v;
    this.uniforms.uExag.value = v;
    this.lineRoot.scale.y = v;
    if (needRebuild) this.rebuildLines();
    this.rebuildCross();
    this.setSliceMarkers([]);
  }

  setLift(v: number) {
    this.lift = v;
    this.uniforms.uLift.value = v;
    this.rebuildLines();
  }

  setSunHour(h: number) {
    const theta = ((h - 6) / 12) * Math.PI;
    const el = Math.sin(theta);
    const L = new THREE.Vector3(Math.cos(theta), Math.max(0.06, el * 0.95 + 0.05), 0.42).normalize();
    this.uniforms.uSun.value.copy(L);
    this.uniforms.uSunI.value = Math.max(0.1, Math.min(1, el));
  }

  setOrbitSpeed(v: number) {
    this.orbitSpeed = v;
  }

  setAutoRotate(b: boolean) {
    this.autoRotate = b;
    if (!this.flight) this.controls.autoRotate = b && this.sel > 0 && !this.drone;
  }

  isTour() {
    return this.tour;
  }

  setTour(b: boolean) {
    this.tour = b;
    this.stopTourTimer();
    if (b) {
      this.stopDrone(true);
      this.controls.autoRotate = this.autoRotate;
      if (!this.sel) {
        this.select(this.idByAdcode(TOUR_ORDER[this.tourIdx]));
      } else if (!this.flight) this.armTour();
    }
  }

  /* ---------------- frame ------------------------------------------- */
  private frame() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    this.uniforms.uTime.value = t;
    this.uniforms.uCam.value.copy(this.camera.position);

    this.selMix += ((this.sel ? 1 : 0) - this.selMix) * Math.min(1, dt * 4);
    this.uniforms.uSelMix.value = this.selMix;
    this.shift += (this.shiftTarget - this.shift) * Math.min(1, dt * 4);
    this.applyShift();

    for (const m of this.flowMats) m.dashOffset -= dt * 0.55;

    this.controls.autoRotateSpeed = this.tour ? 3.2 : this.orbitSpeed;
    if (this.flight) this.stepFlight();
    this.controls.update();

    // pointer hover
    if (this.ptr.dirty && !this.ptr.down) {
      this.ptr.dirty = false;
      if (this.ptr.inside) {
        const hit = this.pick(this.ptr.x, this.ptr.y);
        const id = hit ? hit.id : 0;
        if (id !== this.hover) {
          this.hover = id;
          this.uniforms.uHover.value = id;
          this.renderer.domElement.style.cursor = id ? "pointer" : "grab";
        }
        const now = performance.now();
        if (now - this.lastCursorEmit > 60) {
          this.lastCursorEmit = now;
          this.cb.onCursor(hit ? { lon: hit.lon, lat: hit.lat, h: hit.h, id, x: this.ptr.x, y: this.ptr.y } : null);
        }
      } else {
        this.hover = 0;
        this.uniforms.uHover.value = 0;
        this.cb.onCursor(null);
      }
    } else if (this.ptr.down) {
      this.hover = 0;
      this.uniforms.uHover.value = 0;
    }

    this.updateLabels();
    this.renderer.render(this.scene, this.camera);

    // fps + adaptive resolution
    this.fpsFrames++;
    this.fpsT += dt;
    if (this.fpsT >= 1) {
      const fps = this.fpsFrames / this.fpsT;
      this.fpsFrames = 0;
      this.fpsT = 0;
      if (fps < 42 && this.pr > 0.8) {
        if (++this.lowStreak >= 2) {
          this.lowStreak = 0;
          this.pr = Math.max(0.75, this.pr - 0.25);
          this.lastW = 0;
          this.resize();
          for (const p of [this.capPoints, this.islPoints, this.peakPoints]) (p.material as THREE.ShaderMaterial).uniforms.uPR.value = this.pr;
        }
      } else this.lowStreak = 0;
      if (fps < 38) {
        this.slowSec++;
        this.fastSec = 0;
      } else if (fps > 57) {
        this.fastSec++;
        this.slowSec = 0;
      } else {
        this.slowSec = 0;
        this.fastSec = 0;
      }
      if (this.tier === "high" && this.slowSec >= 3 && this.pr <= 1.0) {
        this.tier = "low";
        this.slowSec = 0;
        this.swapTier(GX_LOW, GY_LOW);
      } else if (this.tier === "low" && !this.upgraded && this.fastSec >= 8 && this.pr >= this.prMax - 0.01) {
        this.tier = "high";
        this.upgraded = true;
        this.fastSec = 0;
        this.swapTier(GX_HIGH, GY_HIGH);
      }
      this.cb.onFps(fps, this.pr);
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.stopTourTimer();
    this.stopDroneTimer();
    for (const [type, fn, target] of this.handlers) target.removeEventListener(type, fn);
    this.ro?.disconnect();
    this.controls?.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.labelRoot?.remove();
  }
}