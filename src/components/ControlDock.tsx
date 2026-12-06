import { useState } from "react";
import type { Layers, StyleMode } from "../lib/world";
import { GEO_DIVIDING_LINES, MOUNTAIN_RANGES, RIVER_SYSTEMS, LAKES_AND_SEAS, type GeoDividingLine, type MountainRangeData, type RiverSystemData, type LakeAndSeaData } from "../data/chinaGeographyMeta";
import { useLang } from "../lib/i18n";

const LAYER_DEFS: { k: keyof Layers; n: string; en: string; c: string }[] = [
  { k: "prov", n: "省界·省名", en: "Provinces", c: "#ffffff" },
  { k: "cap", n: "省会", en: "Capitals", c: "#ffd27a" },
  { k: "mount", n: "山脉山峰", en: "Mountains", c: "#e0a070" },
  { k: "river", n: "江河", en: "Rivers", c: "#4ab8ff" },
  { k: "lake", n: "湖泊", en: "Lakes", c: "#7fe9ff" },
  { k: "sea", n: "海域", en: "Seas", c: "#5a9bff" },
  { k: "grat", n: "经纬网", en: "Graticule", c: "#9fb4c8" },
  { k: "city", n: "市界·市名", en: "Cities", c: "#8fd8ff" },
];
const STYLES: { k: StyleMode; n: string; en: string }[] = [
  { k: "terrain", n: "地形", en: "Terrain" },
  { k: "admin", n: "行政", en: "Admin" },
  { k: "contour", n: "等高线", en: "Contour" },
  { k: "obsidian", n: "曜石", en: "Obsidian" },
  { k: "satellite", n: "卫星", en: "Satellite" },
  { k: "qianli", n: "千里江山", en: "Ink Art" },
  { k: "cyber", n: "赛博", en: "Cyber" },
  { k: "night", n: "夜间灯火", en: "Night" },
];

function Toggle({ on, onClick, children, color }: { on: boolean; onClick: () => void; children: React.ReactNode; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={
        "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] transition " +
        (on ? "bg-white/12 text-white ring-1 ring-white/20" : "bg-white/[0.03] text-slate-500 ring-1 ring-white/5 hover:text-slate-300")
      }
    >
      <span className="h-2 w-2 rounded-full transition" style={{ background: on ? color : "transparent", boxShadow: on ? `0 0 8px ${color}` : "none", border: on ? "none" : "1px solid #556" }} />
      {children}
    </button>
  );
}

function Slider({ label, value, min, max, step, fmt, onChange }: { label: string; value: number; min: number; max: number; step: number; fmt: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className="mt-3">
      <div className="mb-1.5 flex items-center justify-between text-[11px] tracking-[0.16em] text-slate-400">
        <span>{label}</span>
        <span className="tabular-nums text-amber-200">{fmt(value)}</span>
      </div>
      <input type="range" className="rng w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  );
}

export interface DockProps {
  style: StyleMode;
  setStyle: (s: StyleMode) => void;
  layers: Layers;
  setLayers: React.Dispatch<React.SetStateAction<Layers>>;
  exag: number;
  setExag: (v: number) => void;
  sunHour: number;
  setSunHour: (v: number) => void;
  lift: number;
  setLift: (v: number) => void;
  orbitSpeed: number;
  setOrbitSpeed: (v: number) => void;
  hasSel: boolean;
  activeDiv: string[];
  onToggleDiv: (id: string, line: GeoDividingLine) => void;
  onInspectMountain: (m: MountainRangeData) => void;
  onInspectRiver: (r: RiverSystemData) => void;
  onInspectLakeSea: (l: LakeAndSeaData) => void;
}

const TABS = [
  { id: "style", zh: "风格", en: "Style" },
  { id: "layers", zh: "图层", en: "Layers" },
  { id: "env", zh: "环境", en: "Scene" },
  { id: "div", zh: "分界线", en: "Divides" },
  { id: "dir", zh: "目录", en: "Index" },
] as const;

export default function ControlDock(p: DockProps) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("style");
  const [dirTab, setDirTab] = useState<"mount" | "river" | "lake">("mount");

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="glass rounded-xl px-4 py-2.5 text-[12px] text-slate-200 hover:bg-white/10">
        {t("⚙ 控制台", "⚙ Controls")}
      </button>
    );

  const hh = Math.floor(p.sunHour);
  const mm = Math.round((p.sunHour - hh) * 60);

  return (
    <div className="glass anim-up rounded-2xl p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex gap-1">
          {TABS.map((tb) => (
            <button key={tb.id} onClick={() => setTab(tb.id)} className={"rounded-lg px-2 py-1 text-[11.5px] transition " + (tab === tb.id ? "bg-white/15 font-semibold text-white" : "text-slate-400 hover:text-slate-200")}>
              {lang === "en" ? tb.en : tb.zh}
            </button>
          ))}
        </div>
        <button onClick={() => setOpen(false)} className="text-[11px] text-slate-500 hover:text-slate-200">
          {t("收起 ▾", "Hide ▾")}
        </button>
      </div>

      {tab === "style" && (
        <>
          <div className="seg grid grid-cols-4 gap-1 rounded-xl bg-black/30 p-1">
            {STYLES.map((s) => (
              <button key={s.k} onClick={() => p.setStyle(s.k)} className={"rounded-lg py-1.5 text-[11.5px] " + (p.style === s.k ? "bg-white/15 font-semibold text-white shadow-inner" : "text-slate-400 hover:text-slate-200")}>
                {lang === "en" ? s.en : s.n}
              </button>
            ))}
          </div>
          <div className="mb-1.5 mt-3 text-[11px] tracking-[0.18em] text-slate-400">{t("海拔图例", "ELEVATION LEGEND")}</div>
          <div
            className="h-2 rounded-full"
            style={{
              background:
                p.style === "contour" || p.style === "cyber"
                  ? "linear-gradient(90deg,#0a4a6e,#26c9d9 40%,#ffb84d 70%,#ff8fdc)"
                  : p.style === "qianli"
                  ? "linear-gradient(90deg,#174742,#2f8f78 30%,#2f7fa8 62%,#e8cf7a)"
                  : p.style === "obsidian"
                  ? "linear-gradient(90deg,#0f2940,#1f4a4f 35%,#8f7a5a 68%,#f2f6ff)"
                  : "linear-gradient(90deg,#2b6650,#548c54 8%,#9eaa61 18%,#cbb575 30%,#bd8a59 46%,#946650 62%,#aa948c 78%,#f7f9ff)",
            }}
          />
          <div className="mt-1 flex justify-between text-[9.5px] tabular-nums text-slate-500">
            <span>0</span>
            <span>1000</span>
            <span>2500</span>
            <span>4000</span>
            <span>5300</span>
            <span>6700 m</span>
          </div>
        </>
      )}

      {tab === "layers" && (
        <div className="flex flex-wrap gap-1.5">
          {LAYER_DEFS.map((l) => (
            <Toggle key={l.k} on={p.layers[l.k]} color={l.c} onClick={() => p.setLayers((s) => ({ ...s, [l.k]: !s[l.k] }))}>
              {lang === "en" ? l.en : l.n}
            </Toggle>
          ))}
        </div>
      )}

      {tab === "env" && (
        <>
          <Slider label={t("地势夸张", "VERTICAL EXAGGERATION")} value={p.exag} min={1} max={40} step={0.5} fmt={(v) => `×${v.toFixed(1)}`} onChange={p.setExag} />
          <Slider label={t("太阳时刻", "SUN TIME")} value={p.sunHour} min={0} max={24} step={0.25} fmt={() => `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`} onChange={p.setSunHour} />
          <Slider label={t("省份抬升", "PROVINCE LIFT")} value={p.lift} min={0} max={0.6} step={0.02} fmt={(v) => (p.hasSel ? `${Math.round(v * 1000)} m` : t("选中省份后可用", "Select a province"))} onChange={p.setLift} />
          <Slider label={t("环绕速度", "ORBIT SPEED")} value={p.orbitSpeed} min={0.5} max={6} step={0.1} fmt={(v) => v.toFixed(1)} onChange={p.setOrbitSpeed} />
        </>
      )}

      {tab === "div" && (
        <div className="space-y-1.5">
          {GEO_DIVIDING_LINES.map((d) => (
            <button
              key={d.id}
              onClick={() => p.onToggleDiv(d.id, d)}
              className={
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] transition " +
                (p.activeDiv.includes(d.id) ? "bg-white/12 text-white ring-1 ring-white/20" : "bg-white/[0.03] text-slate-400 ring-1 ring-white/5 hover:text-slate-200")
              }
            >
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color, boxShadow: p.activeDiv.includes(d.id) ? `0 0 8px ${d.color}` : "none" }} />
              <span className="flex-1">{d.name}</span>
            </button>
          ))}
          <div className="pt-1 text-[10px] leading-relaxed text-slate-500">
            {t("点击在 3D 地形上叠加/移除分界线，并打开地理释义卡。", "Click to overlay or remove geographic dividing lines on the 3D terrain.")}
          </div>
        </div>
      )}

      {tab === "dir" && (
        <>
          <div className="mb-2 flex gap-1">
            {([["mount", t("山脉", "Mountains")], ["river", t("江河", "Rivers")], ["lake", t("湖海", "Lakes & Seas")]] as const).map(([k, n]) => (
              <button key={k} onClick={() => setDirTab(k)} className={"rounded-lg px-2.5 py-1 text-[11.5px] " + (dirTab === k ? "bg-white/15 font-semibold text-white" : "text-slate-400 hover:text-slate-200")}>
                {n}
              </button>
            ))}
          </div>
          <div className="scrollbar-thin max-h-44 space-y-1 overflow-y-auto pr-1">
            {dirTab === "mount" &&
              MOUNTAIN_RANGES.map((m) => (
                <button key={m.id} onClick={() => p.onInspectMountain(m)} className="flex w-full items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-left text-[12px] text-slate-300 ring-1 ring-white/5 transition hover:bg-white/10 hover:text-white">
                  <span className="truncate">▲ {lang === "en" ? m.enName : m.name}</span>
                  <span className="ml-2 shrink-0 tabular-nums text-[10.5px] text-amber-200/80">{m.peakElevation.toLocaleString()} m</span>
                </button>
              ))}
            {dirTab === "river" &&
              RIVER_SYSTEMS.map((r) => (
                <button key={r.id} onClick={() => p.onInspectRiver(r)} className="flex w-full items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-left text-[12px] text-slate-300 ring-1 ring-white/5 transition hover:bg-white/10 hover:text-white">
                  <span className="truncate">≈ {lang === "en" ? r.enName : r.name.split("（")[0]}</span>
                  <span className="ml-2 shrink-0 tabular-nums text-[10.5px] text-cyan-200/80">{r.lengthKm.toLocaleString()} km</span>
                </button>
              ))}
            {dirTab === "lake" &&
              LAKES_AND_SEAS.map((l) => (
                <button key={l.id} onClick={() => p.onInspectLakeSea(l)} className="flex w-full items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-left text-[12px] text-slate-300 ring-1 ring-white/5 transition hover:bg-white/10 hover:text-white">
                  <span className="truncate">{l.kind === "lake" ? "◍" : "◠"} {lang === "en" ? l.enName : l.name}</span>
                  <span className="ml-2 shrink-0 text-[10.5px] text-slate-500">
                    {l.kind === "lake" ? t("湖泊", "Lake") : l.kind === "sea" ? t("海域", "Sea") : t("海峡", "Strait")}
                  </span>
                </button>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
