import { useMemo } from "react";
import type { ProfileSample } from "../lib/world";
import { CROSS_SECTION_PRESETS, type CrossSectionPreset } from "../data/chinaGeographyMeta";
import { useLang } from "../lib/i18n";

export interface CrossProps {
  isOpen: boolean;
  onClose: () => void;
  activePresetId: string;
  onSelectPreset: (p: CrossSectionPreset) => void;
  customMode: boolean;
  onToggleCustomMode: () => void;
  customPoints: [number, number][];
  samples: ProfileSample[];
  hoveredSample: ProfileSample | null;
  onHoverSample: (s: ProfileSample | null) => void;
}

export default function CrossSectionModal(p: CrossProps) {
  const { t } = useLang();
  const activePreset = CROSS_SECTION_PRESETS.find((x) => x.id === p.activePresetId) || CROSS_SECTION_PRESETS[0];

  const stats = useMemo(() => {
    if (!p.samples.length) return { maxElev: 6000, minElev: 0, avgElev: 0, totalKm: 0 };
    let maxE = -99999, minE = 99999, sum = 0;
    for (const s of p.samples) {
      if (s.elevationM > maxE) maxE = s.elevationM;
      if (s.elevationM < minE) minE = s.elevationM;
      sum += s.elevationM;
    }
    return { maxElev: Math.max(maxE, 2500), minElev: Math.min(0, minE), avgElev: Math.round(sum / p.samples.length), totalKm: p.samples[p.samples.length - 1]?.distanceKm || 0 };
  }, [p.samples]);

  const W = 780, H = 148, PAD_L = 46, PAD_R = 18, PAD_T = 16, PAD_B = 24;
  const plotW = W - PAD_L - PAD_R, plotH = H - PAD_T - PAD_B;
  const elevSpan = Math.max(1000, stats.maxElev - stats.minElev);

  const pathD = useMemo(() => {
    if (p.samples.length < 2) return "";
    return p.samples
      .map((s, i) => `${i === 0 ? "M" : "L"}${(PAD_L + s.progress * plotW).toFixed(1)},${(PAD_T + plotH - ((s.elevationM - stats.minElev) / elevSpan) * plotH).toFixed(1)}`)
      .join(" ");
  }, [p.samples, plotW, plotH, stats.minElev, elevSpan]);
  const areaD = pathD ? `${pathD} L${PAD_L + plotW},${PAD_T + plotH} L${PAD_L},${PAD_T + plotH} Z` : "";

  if (!p.isOpen) return null;

  return (
    <div className="glass pointer-events-auto fixed bottom-4 left-1/2 z-30 w-[94vw] max-w-[920px] -translate-x-1/2 rounded-2xl p-4 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13px] font-semibold tracking-wide text-amber-200">
              {t("⛰ 三维地形高程剖面 · 真实 DEM 切割", "⛰ 3D Elevation Cross-Section · Real DEM Slice")}
            </h3>
            <span className="rounded-full bg-cyan-400/10 px-2 py-0.5 font-mono text-[10.5px] text-cyan-200 ring-1 ring-cyan-300/25">
              {t("全长", "Len")} {stats.totalKm.toLocaleString()} km · {t("峰值", "Max")} {stats.maxElev.toLocaleString()} m · {t("均值", "Avg")} {stats.avgElev.toLocaleString()} m
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
            {p.customMode
              ? p.customPoints.length < 2
                ? t(
                    `在 3D 地图上依次点击两个位置生成自定义剖面（已选 ${p.customPoints.length}/2 点）`,
                    `Click two points on the 3D map to generate a custom transect (${p.customPoints.length}/2 selected)`
                  )
                : `${t("自定义剖面", "Custom transect")}: (${p.customPoints[0][0].toFixed(1)}°E, ${p.customPoints[0][1].toFixed(1)}°N) → (${p.customPoints[1][0].toFixed(1)}°E, ${p.customPoints[1][1].toFixed(1)}°N)`
              : activePreset.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {CROSS_SECTION_PRESETS.map((preset) => {
            const active = !p.customMode && preset.id === p.activePresetId;
            return (
              <button
                key={preset.id}
                onClick={() => p.onSelectPreset(preset)}
                className={"rounded-lg px-2.5 py-1 text-[11.5px] transition " + (active ? "bg-amber-400 font-semibold text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.45)]" : "bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/10")}
              >
                {preset.name.replace(/剖面|中国/g, "").slice(0, 10)}
              </button>
            );
          })}
          <button
            onClick={p.onToggleCustomMode}
            className={"rounded-lg px-2.5 py-1 text-[11.5px] transition " + (p.customMode ? "bg-cyan-300 font-semibold text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.5)]" : "bg-white/[0.05] text-cyan-200 ring-1 ring-cyan-300/30 hover:bg-white/10")}
          >
            {t("✛ 两点画线", "✛ Custom Line")}
          </button>
          <button onClick={p.onClose} className="rounded-lg bg-white/[0.05] px-2 py-1 text-[11.5px] text-slate-400 ring-1 ring-white/10 hover:bg-white/10 hover:text-white" title={t("关闭剖面仪", "Close profiler")}>
            ✕
          </button>
        </div>
      </div>

      <div className="relative mt-2 select-none">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-[145px] w-full cursor-crosshair overflow-visible"
          onMouseMove={(e) => {
            if (!p.samples.length) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const tPos = Math.max(0, Math.min(1, (relX - PAD_L) / plotW));
            p.onHoverSample(p.samples[Math.round(tPos * (p.samples.length - 1))] || null);
          }}
          onMouseLeave={() => p.onHoverSample(null)}
        >
          <defs>
            <linearGradient id="elevAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#06b6d4" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="elevStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
          {[0, 1000, 2000, 4000, 6000]
            .filter((v) => v <= stats.maxElev && v >= stats.minElev)
            .map((v) => {
              const y = PAD_T + plotH - ((v - stats.minElev) / elevSpan) * plotH;
              return (
                <g key={v}>
                  <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke={v === 4000 || v === 1000 ? "#f59e0b44" : "#33415588"} strokeDasharray={v === 4000 || v === 1000 ? "4 3" : "2 2"} />
                  <text x={PAD_L - 6} y={y + 3} textAnchor="end" className="fill-slate-400 font-mono text-[9.5px]">
                    {v}m
                  </text>
                </g>
              );
            })}
          {stats.maxElev >= 4000 && (
            <text x={W - PAD_R - 4} y={PAD_T + plotH - ((4000 - stats.minElev) / elevSpan) * plotH - 4} textAnchor="end" className="fill-amber-400/80 text-[9px]">
              {t("第一级阶梯基准 (4000m)", "1st-Tier Plateau Baseline (4000m)")}
            </text>
          )}
          {areaD && <path d={areaD} fill="url(#elevAreaGrad)" />}
          {pathD && <path d={pathD} fill="none" stroke="url(#elevStrokeGrad)" strokeWidth="2.2" strokeLinecap="round" />}
          <text x={PAD_L} y={H - 4} className="fill-amber-300 font-mono text-[10px]">
            ▶ {p.customMode ? t("起点", "Start") : activePreset.startLabel}
          </text>
          <text x={W - PAD_R} y={H - 4} textAnchor="end" className="fill-emerald-300 font-mono text-[10px]">
            {p.customMode ? t("终点", "End") : activePreset.endLabel} ◀
          </text>
          {p.hoveredSample && (
            <g>
              <line x1={PAD_L + p.hoveredSample.progress * plotW} y1={PAD_T} x2={PAD_L + p.hoveredSample.progress * plotW} y2={PAD_T + plotH} stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" />
              <circle cx={PAD_L + p.hoveredSample.progress * plotW} cy={PAD_T + plotH - ((p.hoveredSample.elevationM - stats.minElev) / elevSpan) * plotH} r="5" fill="#22d3ee" stroke="#0f172a" strokeWidth="2" />
            </g>
          )}
        </svg>
        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-1 text-[11.5px] text-slate-300">
          <span className="line-clamp-1 text-slate-400">
            {!p.customMode
              ? activePreset.description
              : t("在海拔曲线上移动鼠标，3D 地图中的青色探针将同步指示对应地形位置", "Move cursor along the elevation curve to sync the cyan probe on the 3D terrain")}
          </span>
          {p.hoveredSample && (
            <span className="shrink-0 rounded-md bg-black/40 px-2.5 py-1 font-mono text-[10.5px] text-cyan-200 ring-1 ring-cyan-300/25">
              {p.hoveredSample.distanceKm} km · {p.hoveredSample.lon}°E {p.hoveredSample.lat}°N · <b className="text-amber-300">{p.hoveredSample.elevationM.toLocaleString()} m</b> · {t("坡度", "Slope")} {p.hoveredSample.slope}° ·{" "}
              {p.hoveredSample.elevationM >= 3500 ? t("第一级阶梯", "Tier 1") : p.hoveredSample.elevationM >= 700 ? t("第二级阶梯", "Tier 2") : t("第三级阶梯", "Tier 3")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
