import { useState } from "react";
import { GEO, HIST_BINS } from "../lib/terrainData";
import { PROV } from "../data/meta";
import { PROVINCE_META_MAP } from "../data/chinaGeographyMeta";
import type { CityItem, ProvDetail } from "../lib/world";
import { useLang } from "../lib/i18n";

const ALL = GEO.provs.map((p) => PROV[p.a]);
const TOTAL_AREA = ALL.reduce((a, m) => a + m.area, 0);
const TOTAL_POP = ALL.reduce((a, m) => a + m.pop, 0);
const TYPE_COLOR: Record<string, string> = { 省: "#7fe9ff", 自治区: "#ffd27a", 直辖市: "#ff9d6e", 特别行政区: "#e39bff" };
const TYPE_EN: Record<string, string> = { 省: "Province", 自治区: "Autonomous Region", 直辖市: "Municipality", 特别行政区: "SAR" };
const BAR_COLORS = ["#2b6650", "#548c54", "#9eaa61", "#cbb575", "#bd8a59", "#946650", "#aa948c", "#e8ecf5"];

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/10">
      <div className="text-[10.5px] text-slate-400">{label}</div>
      <div className="mt-0.5 text-[16px] font-semibold tabular-nums text-white">
        {value}
        {unit && <span className="ml-0.5 text-[10.5px] font-normal text-slate-400">{unit}</span>}
      </div>
    </div>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <div className="mb-1 text-[10.5px] tracking-[0.2em] text-slate-500">{title}</div>
      <p className="text-[12px] leading-relaxed text-slate-300">{text}</p>
    </div>
  );
}

export interface InfoProps {
  id: number;
  detail: ProvDetail | null;
  orbit: boolean;
  setOrbit: (b: boolean) => void;
  onClose: () => void;
  onFocus: (lon: number, lat: number) => void;
  cities: CityItem[];
  cityHi: number | null;
  onCity: (adcode: number | null, fly: boolean) => void;
  onFocusCapital: () => void;
}

export default function InfoPanel(p: InfoProps) {
  const { lang, t } = useLang();
  const [citiesOpen, setCitiesOpen] = useState(true);
  const ad = p.id ? GEO.provs[p.id - 1].a : "";
  const m = ad ? PROV[ad] : null;
  const m2 = ad ? PROVINCE_META_MAP[Number(ad)] : undefined;
  const d = p.detail;
  const color = m ? TYPE_COLOR[m.type] : "#7fe9ff";

  const fmtPop = (wan: number) =>
    lang === "en"
      ? wan >= 10000
        ? (wan / 10000).toFixed(2) + "B"
        : (wan / 100).toFixed(1) + "M"
      : wan >= 10000
      ? (wan / 10000).toFixed(2) + " 亿"
      : Math.round(wan).toLocaleString() + " 万";

  return (
    <div className="glass anim-in pointer-events-auto flex max-h-full flex-col overflow-hidden rounded-2xl">
      <div className="px-5 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-cyan-200/80">
          <span className="h-px w-5 bg-cyan-200/60" />
          {m ? t("PROVINCE · 省级行政区", "PROVINCE / REGION") : t("OVERVIEW · 全国概览", "NATIONAL OVERVIEW")}
        </div>
        <div className="mt-1 flex items-start justify-between gap-2">
          <h2 className="serif text-[24px] font-bold leading-tight tracking-wide text-white">{m ? m.short : t("中国", "China")}</h2>
          {m && (
            <button onClick={p.onClose} className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-200 transition hover:bg-white/20" title={t("返回全国视角 (Esc)", "Return to national view (Esc)")}>
              ✕
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {m ? (
            <>
              <span className="rounded-full px-2.5 py-0.5 text-[11px] ring-1" style={{ color, background: color + "22", borderColor: color + "55" }}>
                {lang === "en" ? TYPE_EN[m.type] || m.type : m.type}
              </span>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300 ring-1 ring-white/10">{t("省会", "Capital")} · {m.cap}</span>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-400 ring-1 ring-white/10">{ad}</span>
            </>
          ) : (
            <>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300 ring-1 ring-white/10">{t("34 个省级行政区", "34 Provincial Regions")}</span>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300 ring-1 ring-white/10">{t("首都 · 北京", "Capital · Beijing")}</span>
            </>
          )}
        </div>
      </div>

      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-5 pb-4">
        {m && d ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t("面积", "Area")} value={lang === "en" ? (m.area * 10000).toLocaleString() : m.area >= 100 ? m.area.toFixed(1) : m.area.toFixed(2)} unit={lang === "en" ? "km²" : "万km²"} />
              <Stat label={t("常住人口", "Population")} value={fmtPop(m.pop)} />
              <Stat label={t("平均海拔", "Mean Elevation")} value={Math.round(d.mean).toLocaleString()} unit="m" />
              <Stat label={t("最高点", "Max Elevation")} value={Math.round(d.peakH).toLocaleString()} unit="m" />
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10.5px] text-slate-400">{t("最高峰", "Highest Peak")}</div>
                  <div className="text-[14px] font-medium text-amber-200">▲ {d.peakName}</div>
                </div>
                <button onClick={() => p.onFocus(d.peakLon, d.peakLat)} className="shrink-0 rounded-lg bg-amber-300/15 px-2.5 py-1.5 text-[11px] text-amber-200 ring-1 ring-amber-200/30 transition hover:bg-amber-300/25">
                  {t("聚焦", "Focus")}
                </button>
              </div>
              {!d.fromTable && <div className="mt-1 text-[10px] text-slate-500">{t("* 由 DEM 自动提取的省内最高点", "* Extracted directly from DEM elevation grid")}</div>}
            </div>
            <div className="flex gap-2">
              <button onClick={p.onFocusCapital} className="flex-1 rounded-lg bg-white/[0.06] py-1.5 text-[11.5px] text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10">
                {t("★ 聚焦省会", "★ Focus Capital")}
              </button>
              <button
                onClick={() => p.setOrbit(!p.orbit)}
                className={"flex-1 rounded-lg py-1.5 text-[11.5px] transition " + (p.orbit ? "bg-amber-300/90 font-medium text-slate-900" : "bg-white/[0.06] text-slate-200 ring-1 ring-white/10 hover:bg-white/10")}
              >
                {p.orbit ? t("◉ 环绕中 · 点击停止", "◉ Orbiting · Stop") : t("○ 360° 环绕视角", "○ 360° Orbit")}
              </button>
            </div>

            {p.cities.length > 0 && (
              <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/10">
                <button onClick={() => setCitiesOpen((v) => !v)} className="flex w-full items-center justify-between text-[11px] tracking-[0.16em] text-slate-400">
                  <span>{t(`下辖地市 · ${p.cities.length}`, `PREFECTURES · ${p.cities.length}`)}</span>
                  <span>{citiesOpen ? "▾" : "▸"}</span>
                </button>
                {citiesOpen && (
                  <div className="scrollbar-thin mt-2 grid max-h-40 grid-cols-2 gap-1 overflow-y-auto pr-1">
                    {p.cities.map((c) => (
                      <button
                        key={c.adcode}
                        onMouseEnter={() => p.onCity(c.adcode, false)}
                        onMouseLeave={() => p.onCity(null, false)}
                        onClick={() => p.onCity(c.adcode, true)}
                        className={
                          "truncate rounded-lg px-2 py-1.5 text-left text-[11.5px] transition " +
                          (p.cityHi === c.adcode ? "bg-amber-300/25 text-amber-100 ring-1 ring-amber-200/40" : "bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white")
                        }
                        title={t("悬停高亮市界，点击飞抵", "Hover to highlight, click to fly")}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {m2 && (
              <>
                <Section title={t("地形地貌", "LANDFORM")} text={m2.landform} />
                <Section title={t("水系水文", "HYDROLOGY")} text={m2.hydrology} />
                <Section title={t("气候特征", "CLIMATE")} text={m2.climate} />
                <div>
                  <div className="mb-1.5 text-[10.5px] tracking-[0.2em] text-slate-500">{t(`著名地标 · 第${m2.step}级阶梯`, `LANDMARKS · TIER ${m2.step}`)}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {m2.famousGeoSpots.map((s) => (
                      <span key={s} className="rounded-full bg-cyan-300/10 px-2.5 py-1 text-[11px] text-cyan-100 ring-1 ring-cyan-200/25">
                        ◈ {s}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[10.5px] tracking-[0.2em] text-slate-500">
                <span>{t("海拔构成", "ELEVATION DISTRIBUTION")}</span>
                <span className="tracking-normal">{t("按面积加权", "Area-weighted")}</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full ring-1 ring-white/10">
                {d.hist.map((f, i) => (f > 0.003 ? <div key={i} style={{ width: `${(f * 100).toFixed(2)}%`, background: BAR_COLORS[i] }} title={`${HIST_BINS[i]} m · ${(f * 100).toFixed(1)}%`} /> : null))}
              </div>
              <div className="mt-2 grid grid-cols-4 gap-x-2 gap-y-1">
                {d.hist.map((f, i) => (
                  <div key={i} className="flex items-center gap-1 text-[9.5px] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-sm" style={{ background: BAR_COLORS[i] }} />
                    <span>{HIST_BINS[i]}</span>
                    <span className="ml-auto tabular-nums text-slate-500">{(f * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-[10.5px] leading-relaxed text-slate-500">
              {t(
                "海拔统计基于 DEM 在本省矢量边界内逐像元计算；点击空白处或按 Esc 返回全国视角。",
                "Elevation statistics are computed per-pixel inside the province polygon from the DEM grid. Press Esc to return to national view."
              )}
            </p>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t("陆地面积", "Land Area")} value={t("约 960", "~9.6M")} unit={t("万km²", "km²")} />
              <Stat label={t("人口合计", "Population")} value={fmtPop(TOTAL_POP)} />
              <Stat label={t("省级行政区", "Regions")} value="34" unit={t("个", "")} />
              <Stat label={t("地势高差", "Elev. Relief")} value="8,900+" unit="m" />
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3.5 py-3 text-[12px] leading-relaxed text-slate-300 ring-1 ring-white/10">
              {t(
                "地势西高东低，呈三级阶梯展布——从青藏高原到东部平原，高差逾八千米。",
                "China's terrain descends from west to east in three distinct topographic tiers, spanning over 8,900 m from the Qinghai-Tibet Plateau to the eastern coastal plains."
              )}
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/10">
              <div className="mb-2 text-[10.5px] tracking-[0.2em] text-slate-500">{t("行政区划构成", "ADMINISTRATIVE DIVISIONS")}</div>
              {[
                ["省", 23],
                ["自治区", 5],
                ["直辖市", 4],
                ["特别行政区", 2],
              ].map(([tp, n]) => (
                <div key={tp as string} className="flex items-center gap-2 py-1 text-[12px]">
                  <span className="h-2 w-2 rounded-full" style={{ background: TYPE_COLOR[tp as string] }} />
                  <span className="text-slate-300">{lang === "en" ? TYPE_EN[tp as string] : tp}</span>
                  <span className="ml-auto tabular-nums text-slate-400">{n}</span>
                </div>
              ))}
              <div className="mt-1 border-t border-white/5 pt-1.5 text-[10.5px] text-slate-500">
                {t(`面积合计 ${TOTAL_AREA.toFixed(1)} 万 km²`, `Total Area: ${(TOTAL_AREA * 10000).toLocaleString()} km²`)}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
