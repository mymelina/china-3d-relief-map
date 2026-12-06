import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "./lib/i18n";
import { ChinaWorld, type CityItem, type CursorInfo, type Layers, type ProfileSample, type ProvDetail, type StyleMode } from "./lib/world";
import { GEO } from "./lib/terrainData";
import { PROV, SPOTS } from "./data/meta";
import { CROSS_SECTION_PRESETS, GEO_DIVIDING_LINES, type DroneTourPreset } from "./data/chinaGeographyMeta";
import prefRaw from "./data/chinaPrefecturesGeo.json";
import InfoPanel from "./components/InfoPanel";
import Overview from "./components/Overview";
import ControlDock from "./components/ControlDock";
import TopBar from "./components/TopBar";
import CrossSectionModal from "./components/CrossSectionModal";
import FeatureCard, { type InspectedFeature } from "./components/FeatureCard";
import DroneOverlay from "./components/DroneOverlay";

const PREF = prefRaw as unknown as Record<string, { features: { properties: { adcode: number; name: string; center?: [number, number]; centroid?: [number, number] } }[] }>;

const DEFAULT_LAYERS: Layers = { prov: true, cap: true, mount: true, river: true, lake: true, sea: true, grat: true, city: true, div: true };

export default function App() {
  const { lang, toggleLang, t } = useLang();
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<ChinaWorld | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState("初始化");
  const [style, setStyle] = useState<StyleMode>("terrain");
  const [layers, setLayers] = useState<Layers>(DEFAULT_LAYERS);
  const [exag, setExag] = useState(8);
  const [sunHour, setSunHour] = useState(10.5);
  const [lift, setLift] = useState(0);
  const [orbitSpeed, setOrbitSpeed] = useState(2);
  const [rotate, setRotate] = useState(true);
  const [tour, setTour] = useState(false);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [sel, setSel] = useState(0);
  const [detail, setDetail] = useState<ProvDetail | null>(null);
  const [cursor, setCursor] = useState<CursorInfo | null>(null);
  const [fps, setFps] = useState({ fps: 60, pr: 1 });
  const [activeDiv, setActiveDiv] = useState<string[]>([]);
  const [feature, setFeature] = useState<InspectedFeature>(null);
  const [cityHi, setCityHi] = useState<number | null>(null);

  const [crossOpen, setCrossOpen] = useState(false);
  const [crossPresetId, setCrossPresetId] = useState(CROSS_SECTION_PRESETS[0].id);
  const [customMode, setCustomMode] = useState(false);
  const [customPoints, setCustomPoints] = useState<[number, number][]>([]);
  const [hoverSample, setHoverSample] = useState<ProfileSample | null>(null);

  const [drone, setDrone] = useState<DroneTourPreset | null>(null);
  const [droneIdx, setDroneIdx] = useState(0);

  /* ---- world lifecycle ---- */
  useEffect(() => {
    if (!stageRef.current) return;
    const w = new ChinaWorld(stageRef.current, {
      onProgress: setProgress,
      onReady: () => setReady(true),
      onCursor: setCursor,
      onSelect: (id) => {
        setSel(id);
        setCityHi(null);
        if (id) setFeature(null);
        setDetail(id ? worldRef.current?.detail(id) ?? null : null);
        setTour(worldRef.current?.isTour() ?? false);
      },
      onFps: (f, pr) => setFps({ fps: f, pr }),
      onDroneWaypoint: (idx) => {
        if (idx === null) {
          setDrone(null);
          setDroneIdx(0);
        } else setDroneIdx(idx);
      },
      onSlicePoint: (lon, lat) => {
        setCustomPoints((prev) => (prev.length >= 2 ? [[lon, lat]] : [...prev, [lon, lat]]));
      },
    });
    worldRef.current = w;
    w.init();
    return () => {
      w.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) worldRef.current?.setStyle(style);
  }, [ready, style]);
  useEffect(() => {
    if (ready) for (const k of Object.keys(layers) as (keyof Layers)[]) worldRef.current?.setLayer(k, layers[k]);
  }, [ready, layers]);
  useEffect(() => {
    if (ready) worldRef.current?.setExag(exag);
  }, [ready, exag]);
  useEffect(() => {
    if (ready) worldRef.current?.setSunHour(sunHour);
  }, [ready, sunHour]);
  useEffect(() => {
    if (ready) worldRef.current?.setLift(lift);
  }, [ready, lift]);
  useEffect(() => {
    if (ready) worldRef.current?.setOrbitSpeed(orbitSpeed);
  }, [ready, orbitSpeed]);
  useEffect(() => {
    if (ready) worldRef.current?.setAutoRotate(rotate);
  }, [ready, rotate]);
  useEffect(() => {
    if (ready) worldRef.current?.setTour(tour);
  }, [ready, tour]);
  useEffect(() => {
    if (ready) worldRef.current?.setActiveDividingLines(activeDiv);
  }, [ready, activeDiv]);

  /* ---- cross-section ---- */
  const crossPreset = CROSS_SECTION_PRESETS.find((x) => x.id === crossPresetId) || CROSS_SECTION_PRESETS[0];
  const crossPath = useMemo<[number, number][] | null>(() => {
    if (!crossOpen) return null;
    if (customMode) return customPoints.length >= 2 ? customPoints : null;
    return crossPreset.points;
  }, [crossOpen, customMode, customPoints, crossPreset]);

  const samples = useMemo(() => {
    if (!ready || !crossPath) return [];
    return worldRef.current?.sampleProfile(crossPath, 180) ?? [];
  }, [ready, crossPath, exag]);

  useEffect(() => {
    if (ready) worldRef.current?.setCrossPath(crossPath);
  }, [ready, crossPath]);
  useEffect(() => {
    if (ready) worldRef.current?.setSliceMode(crossOpen && customMode);
  }, [ready, crossOpen, customMode]);
  useEffect(() => {
    if (ready) worldRef.current?.setSliceMarkers(crossOpen && customMode ? customPoints : []);
  }, [ready, crossOpen, customMode, customPoints]);
  useEffect(() => {
    if (ready) worldRef.current?.setCrossProbe(hoverSample);
  }, [ready, hoverSample]);

  /* ---- cities ---- */
  const cities = useMemo<CityItem[]>(() => {
    if (!sel) return [];
    const fc = PREF[GEO.provs[sel - 1].a];
    if (!fc) return [];
    return fc.features
      .filter((f) => f.properties.center || f.properties.centroid)
      .map((f) => ({ adcode: f.properties.adcode, name: f.properties.name, center: (f.properties.centroid || f.properties.center)! }));
  }, [sel]);

  const onCity = useCallback((adcode: number | null, fly: boolean) => {
    worldRef.current?.highlightCity(adcode, fly);
    setCityHi(adcode);
  }, []);

  /* ---- actions ---- */
  const select = useCallback((id: number) => {
    setTour(false);
    worldRef.current?.setTour(false);
    worldRef.current?.select(id);
  }, []);

  const flySpot = useCallback((lon: number, lat: number, dist: number) => {
    setTour(false);
    worldRef.current?.setTour(false);
    worldRef.current?.flyToSpot(lon, lat, dist);
    setQ("");
    setFocus(false);
  }, []);

  const inspect = useCallback((f: InspectedFeature) => {
    setFeature(f);
    if (worldRef.current && sel) worldRef.current.select(0);
  }, [sel]);

  const toggleDiv = useCallback((id: string, line: (typeof GEO_DIVIDING_LINES)[number]) => {
    setActiveDiv((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    inspect({ type: "dividing_line", data: line });
  }, [inspect]);

  const startDrone = useCallback((t: DroneTourPreset) => {
    setTour(false);
    setDrone(t);
    setDroneIdx(0);
    setCrossOpen(false);
    worldRef.current?.startDroneTour(t);
  }, []);
  const stopDrone = useCallback(() => {
    worldRef.current?.stopDrone(true);
    setDrone(null);
  }, []);

  /* ---- keyboard ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "Escape") {
        if (focus) {
          setFocus(false);
          setQ("");
        } else if (crossOpen) setCrossOpen(false);
        else if (drone) stopDrone();
        else if (feature) setFeature(null);
        else select(0);
        (e.target as HTMLElement)?.blur?.();
        return;
      }
      if (tag === "INPUT") return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === " ") {
        e.preventDefault();
        setRotate((r) => !r);
      } else if (e.key.toLowerCase() === "t") {
        setTour((t) => !t);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, crossOpen, drone, feature, select, stopDrone]);

  /* ---- search ---- */
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out: { key: string; name: string; sub: string; lon: number; lat: number; dist: number; id?: number }[] = [];
    GEO.provs.forEach((p, i) => {
      const m = PROV[p.a];
      if ((m.short + m.cap + p.a).toLowerCase().includes(s)) out.push({ key: "p" + p.a, name: m.short, sub: `省级行政区 · 省会 ${m.cap}`, lon: 0, lat: 0, dist: 0, id: i + 1 });
    });
    for (const sp of SPOTS) if (sp.n.toLowerCase().includes(s)) out.push({ key: "s" + sp.n, name: sp.n, sub: sp.sub, lon: sp.lon, lat: sp.lat, dist: sp.dist });
    return out.slice(0, 8);
  }, [q]);

  const pickResult = (r: (typeof results)[number]) => {
    if (r.id) select(r.id);
    else flySpot(r.lon, r.lat, r.dist);
    setQ("");
    setFocus(false);
    searchRef.current?.blur();
  };

  const cursorProv = cursor && cursor.id ? PROV[GEO.provs[cursor.id - 1].a] : null;
  const selMeta = sel ? PROV[GEO.provs[sel - 1].a] : null;

  return (
    <div className="stage-bg fixed inset-0 select-none overflow-hidden text-slate-100">
      <div className="stage-glow pointer-events-none absolute inset-0" />
      <div ref={stageRef} className="absolute inset-0" />
      <div className="vignette pointer-events-none absolute inset-0" />

      {/* top-left: title + search */}
      <header className="pointer-events-none absolute left-5 top-5 z-20 w-[min(350px,calc(100vw-40px))]">
        <div className="anim-up">
          <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.22em] text-cyan-200/75">
            <span className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
              {t("INTERACTIVE 3D ATLAS · 在线高清预览", "INTERACTIVE 3D ATLAS · WEB PREVIEW")}
            </span>
            <button
              onClick={toggleLang}
              className="pointer-events-auto rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-normal text-cyan-200 ring-1 ring-cyan-300/30 md:hidden"
            >
              {lang === "zh" ? "EN" : "中文"}
            </button>
          </div>
          <h1 className="serif mt-1 text-[23px] font-bold leading-none tracking-[0.03em] text-white">
            china-3d-relief-map
          </h1>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            {t(
              "6144×4992 在线预览 DEM（原版 1.61 亿像素 14080×11440 需本地构建）· 剖面 / 巡游 / 夜景",
              "6144×4992 Web Preview DEM (full 161 Mpx / 14080×11440 via local build) · Profile · Drone · Night"
            )}
          </p>
        </div>
        <div className="pointer-events-auto relative mt-3">
          <div className="glass flex items-center gap-2 rounded-xl px-3 py-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9fb4c8" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) pickResult(results[0]);
              }}
              placeholder={t("搜索省份 / 山峰 / 江河湖海…  ( / )", "Search provinces, mountains, rivers, lakes… ( / )")}
              className="w-full bg-transparent text-[12.5px] text-white placeholder-slate-500 outline-none"
            />
            {q && (
              <button onClick={() => setQ("")} className="text-slate-500 hover:text-white">
                ✕
              </button>
            )}
          </div>
          {focus && results.length > 0 && (
            <div className="glass absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl">
              {results.map((r) => (
                <button key={r.key} onMouseDown={(e) => e.preventDefault()} onClick={() => pickResult(r)} className="flex w-full items-center justify-between px-3.5 py-2 text-left transition hover:bg-white/10">
                  <span className="text-[12.5px] text-white">{r.name}</span>
                  <span className="text-[10.5px] text-slate-400">{r.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {selMeta && (
          <button onClick={() => select(0)} className="glass pointer-events-auto anim-up mt-2.5 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] text-amber-200 transition hover:bg-white/10">
            <span>◀</span> {t("返回全国 · 当前", "Back to China ·")} {selMeta.short}
          </button>
        )}
      </header>

      {/* top-center command bar */}
      {ready && (
        <TopBar
          crossOpen={crossOpen}
          onToggleCross={() => setCrossOpen((v) => !v)}
          drone={drone}
          onStartDrone={startDrone}
          onStopDrone={stopDrone}
          divShowcase={activeDiv.length === GEO_DIVIDING_LINES.length}
          onToggleDivShowcase={() => setActiveDiv((prev) => (prev.length === GEO_DIVIDING_LINES.length ? [] : GEO_DIVIDING_LINES.map((d) => d.id)))}
          onReset={() => {
            setCrossOpen(false);
            stopDrone();
            setFeature(null);
            select(0);
          }}
        />
      )}

      {/* right panel */}
      <aside className="pointer-events-none absolute bottom-24 right-5 top-5 z-10 hidden w-[min(330px,calc(100vw-40px))] flex-col md:flex">
        {ready && (
          <>
            {sel ? (
              <InfoPanel
                id={sel}
                detail={detail}
                orbit={rotate}
                setOrbit={setRotate}
                onClose={() => select(0)}
                onFocus={(lon, lat) => flySpot(lon, lat, 9)}
                cities={cities}
                cityHi={cityHi}
                onCity={onCity}
                onFocusCapital={() => worldRef.current?.focusCapital()}
              />
            ) : feature ? (
              <FeatureCard f={feature} onClose={() => setFeature(null)} onFly={(lon, lat, dist) => flySpot(lon, lat, dist)} />
            ) : (
              <Overview onSpot={(i) => flySpot(SPOTS[i].lon, SPOTS[i].lat, SPOTS[i].dist)} />
            )}
          </>
        )}
      </aside>

      {/* bottom-left control dock */}
      {ready && (
        <div className="pointer-events-auto absolute bottom-5 left-5 z-20 w-[min(340px,calc(100vw-40px))] max-md:hidden">
          <ControlDock
            style={style}
            setStyle={setStyle}
            layers={layers}
            setLayers={setLayers}
            exag={exag}
            setExag={setExag}
            sunHour={sunHour}
            setSunHour={setSunHour}
            lift={lift}
            setLift={setLift}
            orbitSpeed={orbitSpeed}
            setOrbitSpeed={setOrbitSpeed}
            hasSel={!!sel}
            activeDiv={activeDiv}
            onToggleDiv={toggleDiv}
            onInspectMountain={(m) => inspect({ type: "mountain", data: m })}
            onInspectRiver={(r) => inspect({ type: "river", data: r })}
            onInspectLakeSea={(l) => inspect({ type: "lake_sea", data: l })}
          />
        </div>
      )}

      {/* bottom-center toolbar (hidden when cross-section or drone active) */}
      {ready && !crossOpen && !drone && (
        <div className="pointer-events-auto absolute bottom-5 left-1/2 z-20 -translate-x-1/2 max-lg:hidden">
          <div className="glass anim-up flex items-center gap-1 rounded-2xl p-1.5">
            <button
              onClick={() => setTour((tVal) => !tVal)}
              className={
                "rounded-xl px-4 py-2 text-[12.5px] font-medium transition " +
                (tour ? "bg-gradient-to-br from-amber-300/90 to-orange-400/90 text-slate-900 shadow-[0_0_24px_rgba(255,180,80,0.45)]" : "text-slate-200 hover:bg-white/10")
              }
            >
              {tour ? t("⏸ 停止巡游", "⏸ Stop Tour") : t("▶ 省份巡游", "▶ Province Tour")}
            </button>
            <button
              onClick={() => setRotate((r) => !r)}
              className={"rounded-xl px-4 py-2 text-[12.5px] font-medium transition " + (rotate ? "bg-white/15 text-white" : "text-slate-400 hover:bg-white/10")}
            >
              {rotate ? t("◉ 环绕中", "◉ Orbiting") : t("○ 自动环绕", "○ Auto Orbit")}
            </button>
            <div className="mx-1 h-5 w-px bg-white/10" />
            <div className="hidden items-center gap-2 px-2 text-[11px] text-slate-500 xl:flex">
              <span>{t("拖拽旋转", "Drag Rotate")}</span>
              <span className="text-slate-600">·</span>
              <span>{t("滚轮缩放", "Scroll Zoom")}</span>
              <span className="text-slate-600">·</span>
              <span>{t("右键平移", "Right-Drag Pan")}</span>
              <span className="text-slate-600">·</span>
              <span>{t("Esc 返回", "Esc Reset")}</span>
            </div>
          </div>
        </div>
      )}

      {/* drone overlay */}
      {ready && drone && <DroneOverlay tour={drone} idx={droneIdx} onStop={stopDrone} />}

      {/* cross-section modal */}
      {ready && (
        <CrossSectionModal
          isOpen={crossOpen}
          onClose={() => setCrossOpen(false)}
          activePresetId={crossPresetId}
          onSelectPreset={(p) => {
            setCustomMode(false);
            setCustomPoints([]);
            setCrossPresetId(p.id);
            setHoverSample(null);
          }}
          customMode={customMode}
          onToggleCustomMode={() => {
            setCustomMode((v) => !v);
            setCustomPoints([]);
            setHoverSample(null);
          }}
          customPoints={customPoints}
          samples={samples}
          hoveredSample={hoverSample}
          onHoverSample={setHoverSample}
        />
      )}

      {/* cursor chip */}
      {cursor && !drone && (
        <div
          className="pointer-events-none absolute z-30 hidden md:block"
          style={{ left: Math.min(cursor.x + 16, (stageRef.current?.clientWidth ?? 800) - 190), top: cursor.y + 18 }}
        >
          <div className="glass rounded-lg px-2.5 py-1.5 text-[10.5px] leading-snug">
            <div className="font-medium text-white">{cursorProv ? cursorProv.short : cursor.h < 0 ? t("海域", "Ocean / Sea") : t("境外 / 未设省", "Outside / Border")}</div>
            <div className="tabular-nums text-slate-400">
              {cursor.lon.toFixed(2)}°E {cursor.lat.toFixed(2)}°N
            </div>
            <div className={"tabular-nums " + (cursor.h >= 0 ? "text-amber-200" : "text-cyan-300")}>
              {cursor.h >= 0 ? `${t("海拔", "Elev.")} ${Math.round(cursor.h).toLocaleString()} m` : `${t("水深", "Depth")} ${Math.round(-cursor.h).toLocaleString()} m`}
            </div>
          </div>
        </div>
      )}

      {/* bottom-right readout */}
      <div className="pointer-events-none absolute bottom-5 right-5 z-10 hidden text-right text-[10px] leading-relaxed text-slate-500 md:block">
        <div className="tabular-nums">
          {Math.round(fps.fps)} FPS · {t("渲染", "DPR")} {fps.pr.toFixed(2)}x · {t("在线 DEM 6144×4992（原版 1.61亿px 需本地构建）", "Web DEM 6144×4992 (Full 161Mpx Local)")}
        </div>
        <div>{t("高程 SRTM/GEBCO · 边界 省级/地市级 · 仅供学习演示", "DEM: SRTM/GEBCO · Province & Prefecture Layers · Visualization Demo")}</div>
      </div>

      {/* loading */}
      <div className={"absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#060a14] transition-opacity duration-700 " + (ready ? "pointer-events-none opacity-0" : "opacity-100")}>
        <div className="relative h-16 w-16">
          <div className="spin-slow absolute inset-0 rounded-full border-2 border-cyan-300/10 border-t-cyan-300" />
          <div className="absolute inset-2 rounded-full border border-amber-300/10 border-b-amber-300" style={{ animation: "spin 1.6s linear infinite reverse" }} />
          <div className="absolute inset-0 flex items-center justify-center text-[18px]">🏔</div>
        </div>
        <div className="serif mt-5 text-[20px] font-bold tracking-[0.08em] text-white">china-3d-relief-map</div>
        <div className="mt-2 text-[12px] text-cyan-200/80">{progress}…</div>
        <div className="mt-2 text-[10.5px] text-slate-500">
          {t("在线预览使用 6144×4992 高清 DEM（完整 1.61 亿像素 14080×11440 请本地构建）", "Web preview uses 6144×4992 DEM (full 161 Mpx / 14080×11440 requires local build)")}
        </div>
        <div className="mt-4 h-0.5 w-44 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-cyan-300 to-amber-300" />
        </div>
      </div>
    </div>
  );
}